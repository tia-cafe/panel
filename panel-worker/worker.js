// Serves the panel static assets (../site) at panel.tiamenu.ir.
export default {
  async fetch(request, env) {
    try {
      const response = await env.ASSETS.fetch(request);
      if (response.status === 404) return new Response('not found', { status: 404 });
      return response;
    } catch {
      return new Response('not found', { status: 404 });
    }
  },
};
