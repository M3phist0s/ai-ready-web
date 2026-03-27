// Returns the full HTML page as a string

export function renderHTML() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>AI Ready — Is Your Repo Ready for AI Coding Tools?</title>
<meta name="description" content="Score your GitHub repository's readiness for AI coding tools like Claude Code, Cursor, Windsurf, and GitHub Copilot. Free, instant analysis.">
<meta property="og:title" content="AI Ready — Score Your Repo's AI Readiness">
<meta property="og:description" content="Paste a GitHub URL. Get an instant AI readiness score. Free.">
<meta property="og:type" content="website">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🤖</text></svg>">
<style>
*{margin:0;padding:0;box-sizing:border-box}
:root{--bg:#0a0a0f;--surface:#12121a;--border:#1e1e2e;--text:#e2e2e8;--muted:#8888a0;--accent:#6366f1;--accent-glow:#6366f140;--green:#22c55e;--yellow:#eab308;--orange:#f97316;--red:#ef4444}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;flex-direction:column;align-items:center}
a{color:var(--accent);text-decoration:none}
a:hover{text-decoration:underline}

.hero{text-align:center;padding:80px 20px 40px;max-width:700px}
.hero h1{font-size:2.8rem;font-weight:800;letter-spacing:-0.03em;margin-bottom:12px;background:linear-gradient(135deg,#fff 0%,#6366f1 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.hero p{font-size:1.15rem;color:var(--muted);line-height:1.6;max-width:500px;margin:0 auto}

.search-box{width:100%;max-width:600px;padding:0 20px;margin:0 auto 60px}
.input-row{display:flex;gap:10px;background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:6px;transition:border-color .2s}
.input-row:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-glow)}
.input-row input{flex:1;background:transparent;border:none;outline:none;color:var(--text);font-size:1rem;padding:12px 16px}
.input-row input::placeholder{color:var(--muted)}
.input-row button{background:var(--accent);color:#fff;border:none;border-radius:8px;padding:12px 28px;font-size:1rem;font-weight:600;cursor:pointer;transition:opacity .15s;white-space:nowrap}
.input-row button:hover{opacity:.9}
.input-row button:disabled{opacity:.5;cursor:not-allowed}

.error{color:var(--red);text-align:center;margin-top:12px;font-size:.9rem}

.result{width:100%;max-width:700px;padding:0 20px;margin-bottom:80px;display:none}
.result.show{display:block;animation:fadeUp .4s ease}
@keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}

.score-card{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:40px;text-align:center;margin-bottom:24px}
.score-ring{position:relative;width:160px;height:160px;margin:0 auto 20px}
.score-ring svg{transform:rotate(-90deg)}
.score-ring .bg{stroke:var(--border);fill:none;stroke-width:10}
.score-ring .fg{fill:none;stroke-width:10;stroke-linecap:round;transition:stroke-dashoffset 1s ease}
.score-number{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:2.8rem;font-weight:800}
.score-grade{font-size:1rem;color:var(--muted);margin-top:4px}
.repo-name{font-size:1.3rem;font-weight:600;margin-top:16px}
.repo-meta{color:var(--muted);font-size:.9rem;margin-top:6px}

.breakdown{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:24px;margin-bottom:24px}
.breakdown h3{font-size:1.1rem;margin-bottom:16px;font-weight:600}
.cat-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border)}
.cat-row:last-child{border-bottom:none}
.cat-name{width:110px;font-size:.85rem;font-weight:500;flex-shrink:0}
.cat-bar{flex:1;height:8px;background:var(--border);border-radius:4px;overflow:hidden}
.cat-bar-fill{height:100%;border-radius:4px;transition:width .8s ease}
.cat-score{width:50px;text-align:right;font-size:.85rem;font-weight:600;flex-shrink:0}
.cat-reason{width:100%;font-size:.78rem;color:var(--muted);padding-left:122px;margin-top:2px;margin-bottom:4px}

.meta-cards{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:24px}
.meta-card{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:16px}
.meta-card h4{font-size:.8rem;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin-bottom:8px}
.meta-card p{font-size:.9rem}
.tag{display:inline-block;background:var(--border);border-radius:6px;padding:2px 8px;margin:2px;font-size:.8rem}

.share-section{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:24px;text-align:center}
.share-section h3{font-size:1rem;margin-bottom:12px}
.badge-preview{margin:12px 0}
.badge-preview img{height:24px}
.badge-code{background:var(--bg);border:1px solid var(--border);border-radius:8px;padding:12px;font-family:monospace;font-size:.8rem;color:var(--muted);text-align:left;overflow-x:auto;cursor:pointer;position:relative}
.badge-code:hover{border-color:var(--accent)}
.badge-code .copy-hint{position:absolute;top:4px;right:8px;font-size:.7rem;color:var(--accent)}
.share-btns{display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap}
.share-btn{background:var(--border);color:var(--text);border:none;border-radius:8px;padding:8px 16px;font-size:.85rem;cursor:pointer;transition:background .15s}
.share-btn:hover{background:var(--accent)}

.footer{text-align:center;padding:40px 20px;color:var(--muted);font-size:.85rem;border-top:1px solid var(--border);width:100%;margin-top:auto}

.loading{display:none;text-align:center;padding:40px}
.loading.show{display:block}
.spinner{width:40px;height:40px;border:3px solid var(--border);border-top-color:var(--accent);border-radius:50%;animation:spin .8s linear infinite;margin:0 auto 16px}
@keyframes spin{to{transform:rotate(360deg)}}

@media(max-width:600px){
  .hero h1{font-size:2rem}
  .hero p{font-size:1rem}
  .input-row{flex-direction:column}
  .input-row button{width:100%}
  .meta-cards{grid-template-columns:1fr}
  .cat-reason{padding-left:0}
  .cat-name{width:90px}
}
</style>
</head>
<body>

<div class="hero">
  <h1>AI Ready</h1>
  <p>Is your repo ready for AI coding tools? Paste a GitHub URL and find out in seconds.</p>
</div>

<div class="search-box">
  <div class="input-row">
    <input type="text" id="url-input" placeholder="https://github.com/owner/repo" autofocus
           aria-label="GitHub repository URL">
    <button id="scan-btn" onclick="scan()">Score it</button>
  </div>
  <div id="error" class="error"></div>
</div>

<div id="loading" class="loading">
  <div class="spinner"></div>
  <p>Scanning repository via GitHub API...</p>
</div>

<div id="result" class="result">
  <div class="score-card">
    <div class="score-ring">
      <svg width="160" height="160" viewBox="0 0 160 160">
        <circle class="bg" cx="80" cy="80" r="70"/>
        <circle class="fg" id="score-arc" cx="80" cy="80" r="70"
                stroke-dasharray="439.8" stroke-dashoffset="439.8"/>
      </svg>
      <div class="score-number" id="score-num">0</div>
    </div>
    <div class="score-grade" id="score-grade"></div>
    <div class="repo-name" id="repo-name"></div>
    <div class="repo-meta" id="repo-meta"></div>
  </div>

  <div class="breakdown" id="breakdown">
    <h3>Score Breakdown</h3>
  </div>

  <div class="meta-cards">
    <div class="meta-card">
      <h4>Languages</h4>
      <p id="languages"></p>
    </div>
    <div class="meta-card">
      <h4>Frameworks</h4>
      <p id="frameworks"></p>
    </div>
    <div class="meta-card">
      <h4>AI Configs Found</h4>
      <p id="ai-configs"></p>
    </div>
    <div class="meta-card">
      <h4>Files Scanned</h4>
      <p id="file-count"></p>
    </div>
  </div>

  <div class="share-section">
    <h3>Share Your Score</h3>
    <div class="badge-preview" id="badge-preview"></div>
    <div class="badge-code" id="badge-code" onclick="copyBadge()">
      <span class="copy-hint">click to copy</span>
      <code id="badge-md"></code>
    </div>
    <div class="share-btns">
      <button class="share-btn" onclick="shareTwitter()">Share on X</button>
      <button class="share-btn" onclick="copyLink()">Copy Link</button>
    </div>
  </div>
</div>

<footer class="footer">
  Built by <a href="https://github.com/M3phist0s/ai-ready">ai-ready</a> —
  the open-source AI readiness scorer.
  Also available as a <a href="https://github.com/M3phist0s/ai-ready">GitHub Action</a> and CLI.
</footer>

<script>
const input = document.getElementById('url-input');
const btn = document.getElementById('scan-btn');
const errorEl = document.getElementById('error');
const loadingEl = document.getElementById('loading');
const resultEl = document.getElementById('result');

input.addEventListener('keydown', e => { if (e.key === 'Enter') scan(); });

// Support ?repo= query param
const params = new URLSearchParams(location.search);
if (params.get('repo')) {
  input.value = params.get('repo');
  setTimeout(scan, 300);
}

let currentResult = null;

async function scan() {
  const url = input.value.trim();
  if (!url) return;

  // Parse owner/repo from various formats
  let match = url.match(/github\\.com\\/([^/]+)\\/([^/\\s?#]+)/);
  if (!match) match = url.match(/^([^/\\s]+)\\/([^/\\s]+)$/);
  if (!match) {
    errorEl.textContent = 'Please enter a valid GitHub URL (e.g., https://github.com/owner/repo)';
    return;
  }

  const owner = match[1];
  const repo = match[2].replace(/\\.git$/, '');

  errorEl.textContent = '';
  resultEl.classList.remove('show');
  loadingEl.classList.add('show');
  btn.disabled = true;
  btn.textContent = 'Scanning...';

  try {
    const res = await fetch('/api/score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ owner, repo }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Scan failed');

    currentResult = data;

    // Update URL for sharing
    history.replaceState(null, '', '?repo=' + encodeURIComponent(owner + '/' + repo));

    renderResult(data);
  } catch (err) {
    errorEl.textContent = err.message;
  } finally {
    loadingEl.classList.remove('show');
    btn.disabled = false;
    btn.textContent = 'Score it';
  }
}

function renderResult(data) {
  const { score, grade, color, breakdown, languages, frameworks,
          existingAiConfigs, totalFiles, packageName, repoUrl, stars } = data;

  // Score ring animation
  const arc = document.getElementById('score-arc');
  const circumference = 439.8;
  const offset = circumference - (score / 100) * circumference;
  arc.style.stroke = color;
  arc.style.strokeDashoffset = offset;

  // Animate number
  animateNumber('score-num', score);

  document.getElementById('score-grade').textContent = 'Grade ' + grade;
  document.getElementById('repo-name').textContent = packageName;
  const metaParts = [];
  if (repoUrl) metaParts.push(repoUrl.replace('https://github.com/', ''));
  if (stars) metaParts.push(stars.toLocaleString() + ' stars');
  metaParts.push(totalFiles + ' files');
  document.getElementById('repo-meta').textContent = metaParts.join(' · ');

  // Breakdown
  const container = document.getElementById('breakdown');
  container.innerHTML = '<h3>Score Breakdown</h3>';
  for (const b of breakdown) {
    const pct = (b.score / b.max) * 100;
    const barColor = pct >= 80 ? 'var(--green)' : pct >= 50 ? 'var(--yellow)' : pct > 0 ? 'var(--orange)' : 'var(--red)';
    container.innerHTML += '<div class="cat-row">' +
      '<span class="cat-name">' + b.category + '</span>' +
      '<div class="cat-bar"><div class="cat-bar-fill" style="width:' + pct + '%;background:' + barColor + '"></div></div>' +
      '<span class="cat-score">' + b.score + '/' + b.max + '</span>' +
      '</div>' +
      '<div class="cat-reason">' + b.reason + '</div>';
  }

  // Meta cards
  document.getElementById('languages').innerHTML =
    languages.slice(0, 6).map(l => '<span class="tag">' + l.language + ' (' + l.fileCount + ')</span>').join(' ') || '<span class="tag">None detected</span>';
  document.getElementById('frameworks').innerHTML =
    frameworks.map(f => '<span class="tag">' + f + '</span>').join(' ') || '<span class="tag">None detected</span>';
  document.getElementById('ai-configs').innerHTML =
    existingAiConfigs.length ? existingAiConfigs.map(c => '<span class="tag">' + c + '</span>').join(' ') : '<span class="tag" style="color:var(--orange)">None — add configs to improve your score!</span>';
  document.getElementById('file-count').textContent = totalFiles.toLocaleString();

  // Badge
  const badgeColor = score >= 90 ? 'brightgreen' : score >= 75 ? 'green' : score >= 60 ? 'yellow' : score >= 40 ? 'orange' : 'red';
  const badgeUrl = 'https://img.shields.io/badge/AI%20Ready-' + score + '%25%20' + grade + '-' + badgeColor;
  const badgeMd = '[![AI Ready](' + badgeUrl + ')](https://ai-ready-web.pages.dev?repo=' + encodeURIComponent(data.repoUrl ? data.repoUrl.replace('https://github.com/', '') : packageName) + ')';

  document.getElementById('badge-preview').innerHTML = '<img src="' + badgeUrl + '" alt="AI Ready Badge">';
  document.getElementById('badge-md').textContent = badgeMd;

  resultEl.classList.add('show');
}

function animateNumber(id, target) {
  const el = document.getElementById(id);
  let current = 0;
  const step = Math.max(1, Math.floor(target / 30));
  const interval = setInterval(() => {
    current += step;
    if (current >= target) { current = target; clearInterval(interval); }
    el.textContent = current;
  }, 25);
}

function copyBadge() {
  const text = document.getElementById('badge-md').textContent;
  navigator.clipboard.writeText(text);
  const hint = document.querySelector('.copy-hint');
  hint.textContent = 'copied!';
  setTimeout(() => { hint.textContent = 'click to copy'; }, 2000);
}

function shareTwitter() {
  if (!currentResult) return;
  const text = 'My repo scored ' + currentResult.score + '/100 on AI readiness! Check yours:';
  const url = location.href;
  window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(url), '_blank');
}

function copyLink() {
  navigator.clipboard.writeText(location.href);
  const btns = document.querySelectorAll('.share-btn');
  btns[1].textContent = 'Copied!';
  setTimeout(() => { btns[1].textContent = 'Copy Link'; }, 2000);
}
</script>
</body>
</html>`;
}
