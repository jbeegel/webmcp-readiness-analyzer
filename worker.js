/**
 * WebMCP Analyzer — Cloudflare Worker Proxy
 *
 * Deploy this worker to keep your Anthropic API key server-side.
 * Set ANTHROPIC_API_KEY as a secret in your Cloudflare Workers dashboard.
 *
 * Deploy:
 *   npx wrangler deploy worker.js
 *
 * Then update index.html fetch URL to point to your worker:
 *   https://YOUR_WORKER.YOUR_SUBDOMAIN.workers.dev/
 */

const ALLOWED_ORIGIN = '*'; // Lock this down to your domain in production
// e.g. const ALLOWED_ORIGIN = 'https://myagency.github.io';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export default {
  async fetch(request, env) {
    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405, headers: CORS_HEADERS });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
        status: 400,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
      });
    }

    // Forward to Anthropic API with server-side key
    const anthropicResp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(body),
    });

    const data = await anthropicResp.json();

    return new Response(JSON.stringify(data), {
      status: anthropicResp.status,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
    });
  }
};
