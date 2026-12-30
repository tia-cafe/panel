// CORS-safe repo backup proxy for the panel (same logic as Ghazal's Pages
// Function, deployed as a standalone Cloudflare Worker).
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, OPTIONS',
  'access-control-allow-headers': 'authorization',
  'access-control-max-age': '86400',
};

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (url.pathname !== '/backup') return new Response('not found', { status: 404, headers: CORS });

    const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
    const repo = url.searchParams.get('repo') ?? '';
    const branch = url.searchParams.get('branch') || 'main';
    if (!token || !repo) return new Response('missing token or repo', { status: 400, headers: CORS });

    const response = await fetch(
      `https://api.github.com/repos/${repo}/zipball/${branch}`,
      { headers: { authorization: `Bearer ${token}`, 'user-agent': 'tia-cafe-panel' } },
    );
    if (!response.ok) return new Response(`GitHub ${response.status}`, { status: response.status, headers: CORS });
    return new Response(response.body, {
      headers: {
        ...CORS,
        'content-type': 'application/zip',
        'content-disposition': 'attachment; filename="tia-cafe-backup.zip"',
      },
    });
  },
};
