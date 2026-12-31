// Serves the panel static assets (../site) at panel.tiamenu.ir and proxies
// authenticated repo backup downloads on /backup.
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, OPTIONS',
  'access-control-allow-headers': 'authorization',
  'access-control-max-age': '86400',
};

async function backup(request, url) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (request.method !== 'GET') return new Response('method not allowed', { status: 405, headers: CORS });

  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  const repo = url.searchParams.get('repo') ?? '';
  const branch = url.searchParams.get('branch') || 'main';
  if (!token) return new Response('missing token', { status: 401, headers: CORS });
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || repo.includes('..') || !/^[\w./-]+$/.test(branch) || branch.includes('..')) {
    return new Response('invalid repo or branch', { status: 400, headers: CORS });
  }

  const response = await fetch(
    `https://api.github.com/repos/${repo}/zipball/${encodeURI(branch)}`,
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
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/backup') return backup(request, url);
    try {
      const response = await env.ASSETS.fetch(request);
      if (response.status === 404) return new Response('not found', { status: 404 });
      return response;
    } catch {
      return new Response('not found', { status: 404 });
    }
  },
};
