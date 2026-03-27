import { scanRepoFromGitHub } from './scanner.js';
import { scoreRepo } from './scorer.js';
import { renderHTML } from './frontend.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // CORS headers for API
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // API endpoint
    if (url.pathname === '/api/score' && request.method === 'POST') {
      return handleScore(request, env, corsHeaders);
    }

    // Health check
    if (url.pathname === '/api/health') {
      return Response.json({ status: 'ok', version: '1.0.0' }, { headers: corsHeaders });
    }

    // Serve frontend for everything else
    const repo = url.searchParams.get('repo');
    const html = renderHTML();

    return new Response(html, {
      headers: {
        'Content-Type': 'text/html;charset=UTF-8',
        'Cache-Control': 'public, max-age=300',
      },
    });
  },
};

async function handleScore(request, env, corsHeaders) {
  try {
    const { owner, repo } = await request.json();

    if (!owner || !repo) {
      return Response.json(
        { error: 'Missing owner or repo' },
        { status: 400, headers: corsHeaders }
      );
    }

    // Sanitize inputs
    const cleanOwner = owner.replace(/[^a-zA-Z0-9_.-]/g, '');
    const cleanRepo = repo.replace(/[^a-zA-Z0-9_.-]/g, '');

    if (!cleanOwner || !cleanRepo) {
      return Response.json(
        { error: 'Invalid owner or repo name' },
        { status: 400, headers: corsHeaders }
      );
    }

    const cacheKey = `score:${cleanOwner}/${cleanRepo}`;

    // Check cache (24h TTL)
    if (env.CACHE) {
      try {
        const cached = await env.CACHE.get(cacheKey, 'json');
        if (cached) {
          return Response.json({ ...cached, cached: true }, {
            headers: { ...corsHeaders, 'X-Cache': 'HIT' },
          });
        }
      } catch { /* cache miss, continue */ }
    }

    // Scan via GitHub API
    const token = env.GITHUB_TOKEN || '';
    const scan = await scanRepoFromGitHub(cleanOwner, cleanRepo, token);

    // Score
    const result = scoreRepo(scan);

    // Cache for 24 hours
    if (env.CACHE) {
      try {
        await env.CACHE.put(cacheKey, JSON.stringify(result), { expirationTtl: 86400 });
      } catch { /* cache write failed, non-critical */ }
    }

    return Response.json(result, {
      headers: { ...corsHeaders, 'X-Cache': 'MISS' },
    });

  } catch (err) {
    const status = err.message.includes('not found') ? 404
      : err.message.includes('rate limit') ? 429
      : 500;

    return Response.json(
      { error: err.message },
      { status, headers: corsHeaders }
    );
  }
}
