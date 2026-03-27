// GitHub API-based scanner — adapts the filesystem scanner to work remotely
// Uses GitHub's git tree API to get the full file listing without cloning

const LANGUAGE_MAP = {
  '.js': 'JavaScript', '.jsx': 'JavaScript (React)', '.ts': 'TypeScript',
  '.tsx': 'TypeScript (React)', '.py': 'Python', '.go': 'Go', '.rs': 'Rust',
  '.java': 'Java', '.kt': 'Kotlin', '.rb': 'Ruby', '.php': 'PHP',
  '.cs': 'C#', '.cpp': 'C++', '.c': 'C', '.swift': 'Swift',
  '.vue': 'Vue', '.svelte': 'Svelte', '.dart': 'Dart', '.zig': 'Zig',
  '.ex': 'Elixir', '.exs': 'Elixir', '.sh': 'Shell', '.lua': 'Lua',
};

const FRAMEWORK_SIGNALS = {
  'next.config': 'Next.js', 'nuxt.config': 'Nuxt', 'svelte.config': 'SvelteKit',
  'astro.config': 'Astro', 'vite.config': 'Vite', 'webpack.config': 'Webpack',
  'angular.json': 'Angular', 'remix.config': 'Remix',
  'tailwind.config': 'Tailwind CSS', 'postcss.config': 'PostCSS',
  'prisma/schema.prisma': 'Prisma', 'drizzle.config': 'Drizzle',
  'Cargo.toml': 'Rust/Cargo', 'go.mod': 'Go Modules',
  'Gemfile': 'Ruby/Bundler', 'composer.json': 'PHP/Composer',
  'build.gradle': 'Gradle', 'pom.xml': 'Maven',
  'Dockerfile': 'Docker', 'docker-compose': 'Docker Compose',
  'wrangler.toml': 'Cloudflare Workers', 'vercel.json': 'Vercel',
  'netlify.toml': 'Netlify', 'fly.toml': 'Fly.io',
};

const AI_CONFIG_FILES = [
  'CLAUDE.md', '.claude/CLAUDE.md', '.cursorrules', '.cursorignore',
  '.windsurfrules', '.github/copilot-instructions.md', '.aider.conf.yml',
  'coderabbit.yaml', '.coderabbit.yaml', '.devin',
];

const CI_PATHS = [
  '.github/workflows', '.gitlab-ci.yml', 'Jenkinsfile',
  '.circleci', '.travis.yml', 'azure-pipelines.yml',
  'bitbucket-pipelines.yml', '.buildkite',
];

const SKIP_DIRS = new Set([
  'node_modules', 'vendor', 'dist', 'build', '.git', '__pycache__',
  '.next', '.nuxt', 'target', 'venv', '.venv',
]);

const LINT_SIGNALS = [
  '.eslintrc', 'eslint.config', '.prettierrc', 'prettier.config',
  '.editorconfig', 'biome.json', 'deno.json', 'ruff.toml',
  'pyproject.toml', '.rubocop.yml', '.golangci.yml', 'clippy.toml',
  'tsconfig.json', 'jsconfig.json',
];

function getExt(filename) {
  const dot = filename.lastIndexOf('.');
  return dot > 0 ? filename.substring(dot) : '';
}

function getBasename(filepath) {
  const slash = filepath.lastIndexOf('/');
  return slash >= 0 ? filepath.substring(slash + 1) : filepath;
}

function getDepth(filepath) {
  return filepath.split('/').length - 1;
}

function getTopDir(filepath) {
  const slash = filepath.indexOf('/');
  return slash >= 0 ? filepath.substring(0, slash) : null;
}

export async function scanRepoFromGitHub(owner, repo, token) {
  const headers = {
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'ai-ready-web/1.0',
  };
  if (token) headers['Authorization'] = `token ${token}`;

  // 1. Get repo metadata
  const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers });
  if (!repoRes.ok) {
    if (repoRes.status === 404) throw new Error(`Repository ${owner}/${repo} not found`);
    if (repoRes.status === 403) throw new Error('GitHub API rate limit exceeded. Try again later.');
    throw new Error(`GitHub API error: ${repoRes.status}`);
  }
  const repoData = await repoRes.json();
  const defaultBranch = repoData.default_branch;

  // 2. Get full tree recursively
  const treeRes = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/trees/${defaultBranch}?recursive=1`,
    { headers }
  );
  if (!treeRes.ok) throw new Error(`Failed to fetch repo tree: ${treeRes.status}`);
  const treeData = await treeRes.json();

  if (treeData.truncated) {
    // Tree was too large — we still have partial data, work with it
  }

  // 3. Filter and process tree entries (max depth 4, skip ignored dirs)
  const entries = [];
  for (const item of treeData.tree) {
    const parts = item.path.split('/');

    // Skip hidden dirs at root (except .github)
    if (parts[0].startsWith('.') && parts[0] !== '.github') continue;

    // Skip ignored directories
    let skip = false;
    for (const part of parts) {
      if (SKIP_DIRS.has(part)) { skip = true; break; }
    }
    if (skip) continue;

    // Max depth 4
    if (parts.length > 5) continue;

    const basename = parts[parts.length - 1];
    const ext = getExt(basename);
    const depth = parts.length - 1;

    entries.push({
      path: item.path,
      name: basename,
      type: item.type === 'blob' ? 'file' : 'dir',
      depth,
      ext,
    });
  }

  const files = entries.filter(e => e.type === 'file');
  const dirs = entries.filter(e => e.type === 'dir');

  // Detect languages
  const langCounts = {};
  for (const file of files) {
    const lang = LANGUAGE_MAP[file.ext];
    if (lang) langCounts[lang] = (langCounts[lang] || 0) + 1;
  }
  const languages = Object.entries(langCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([language, fileCount]) => ({ language, fileCount }));
  const primaryLanguage = languages[0]?.language || 'Unknown';

  // Detect frameworks
  const frameworks = [];
  for (const [signal, name] of Object.entries(FRAMEWORK_SIGNALS)) {
    for (const entry of entries) {
      if (entry.name.startsWith(signal) || entry.path.includes(signal)) {
        if (!frameworks.includes(name)) frameworks.push(name);
        break;
      }
    }
  }

  // Check README
  const readmeEntry = files.find(f =>
    f.depth === 0 && (f.name.toLowerCase() === 'readme.md' || f.name.toLowerCase() === 'readme')
  );
  const hasReadme = !!readmeEntry;

  // Fetch README content for description and length
  let readmeLength = 0;
  let readmeDescription = '';
  if (hasReadme) {
    try {
      const readmeRes = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/readme`,
        { headers: { ...headers, 'Accept': 'application/vnd.github.v3.raw' } }
      );
      if (readmeRes.ok) {
        const content = await readmeRes.text();
        readmeLength = content.length;
        // Extract first meaningful paragraph
        const lines = content.split('\n');
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          if (trimmed.startsWith('#')) continue;
          if (trimmed.startsWith('[![') || trimmed.startsWith('![')) continue;
          if (trimmed.startsWith('<!--')) continue;
          if (trimmed.startsWith('---')) continue;
          readmeDescription = trimmed.slice(0, 300);
          break;
        }
      }
    } catch { /* non-critical */ }
  }

  // Fetch package.json for metadata
  let packageDescription = '';
  let packageName = '';
  let packageScripts = {};
  const hasPackageJson = files.some(f => f.depth === 0 && f.name === 'package.json');
  if (hasPackageJson) {
    try {
      const pkgRes = await fetch(
        `https://raw.githubusercontent.com/${owner}/${repo}/${defaultBranch}/package.json`,
        { headers }
      );
      if (pkgRes.ok) {
        const pkg = await pkgRes.json();
        packageDescription = pkg.description || '';
        packageName = pkg.name || '';
        packageScripts = pkg.scripts || {};
      }
    } catch { /* non-critical */ }
  }

  // Check manifest
  const manifestFiles = [
    'package.json', 'pyproject.toml', 'Cargo.toml', 'go.mod', 'Gemfile',
    'composer.json', 'build.gradle', 'pom.xml', 'requirements.txt',
  ];
  const hasManifest = files.some(f => f.depth === 0 && manifestFiles.includes(f.name));

  // Tests
  const testFiles = files.filter(f => {
    const n = f.name.toLowerCase();
    return n.includes('test') || n.includes('spec');
  });
  const testDirs = dirs.filter(d =>
    ['tests', 'test', '__tests__', 'spec', 'e2e', 'integration'].includes(d.name)
  );
  const hasTests = testFiles.length > 0 || testDirs.length > 0;
  const testFileCount = testFiles.length;

  // CI/CD
  const hasCi = CI_PATHS.some(p =>
    entries.some(e => e.path === p || e.path.startsWith(p + '/'))
  );

  // AI configs
  const existingAiConfigs = AI_CONFIG_FILES.filter(config =>
    entries.some(e => e.path === config)
  );

  // Linting
  const hasLinting = LINT_SIGNALS.some(signal =>
    files.some(f => f.name.startsWith(signal.replace('*', '')) || f.name === signal)
  );

  // Type safety
  const hasTypes = files.some(f => ['.ts', '.tsx'].includes(f.ext)) ||
    files.some(f => f.name === 'tsconfig.json') ||
    files.some(f => f.name.endsWith('.pyi')) ||
    files.some(f => f.name === 'py.typed');

  // Docs
  const hasDocs = dirs.some(d =>
    d.depth === 0 && ['docs', 'doc', 'documentation', 'wiki'].includes(d.name)
  );

  // Contributing
  const hasContributing = files.some(f =>
    f.depth === 0 && f.name.toLowerCase().startsWith('contributing')
  );

  // License
  const hasLicense = files.some(f =>
    f.depth === 0 && (f.name.toLowerCase().startsWith('license') || f.name.toLowerCase().startsWith('licence'))
  );

  // Top-level dirs
  const topLevelDirs = [...new Set(
    entries
      .filter(e => e.type === 'dir' && e.depth === 0)
      .map(e => e.name)
  )];
  const hasSrcDir = topLevelDirs.some(d =>
    ['src', 'lib', 'app', 'pkg', 'internal', 'cmd'].includes(d)
  );

  return {
    repoPath: `${owner}/${repo}`,
    repoUrl: repoData.html_url,
    repoDescription: repoData.description || '',
    stars: repoData.stargazers_count,
    totalFiles: files.length,
    languages,
    primaryLanguage,
    frameworks,
    hasReadme,
    readmeLength,
    readmeDescription,
    packageDescription,
    packageName: packageName || repo,
    packageScripts,
    hasManifest,
    hasTests,
    testFileCount,
    hasCi,
    existingAiConfigs,
    hasLinting,
    hasTypes,
    hasDocs,
    hasContributing,
    hasLicense,
    hasSrcDir,
    topLevelDirs,
  };
}
