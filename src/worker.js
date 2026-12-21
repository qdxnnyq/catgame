export default {
  async fetch(request, env) {
    if (!env.ASSETS) {
      return new Response('Assets are not configured.', { status: 500 });
    }
    return env.ASSETS.fetch(request);
  },
};
