// Serves the GitHub Pages panel at panel.tiamenu.ir (the Cloudflare login
// available here has Workers routes but no DNS edit permission).
const ORIGIN = 'https://tia-cafe.github.io/panel';

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('method not allowed', { status: 405 });
    }
    const target = new URL(ORIGIN + (url.pathname === '/' ? '/' : url.pathname));
    target.search = url.search;
    const response = await fetch(target.toString(), {
      method: request.method,
      headers: { 'user-agent': request.headers.get('user-agent') || 'tia-cafe-panel' },
    });
    return new Response(response.body, {
      status: response.status,
      headers: response.headers,
    });
  },
};
