// Serves the panel static assets (../site) at panel.tiamenu.ir.
export default {
  fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
