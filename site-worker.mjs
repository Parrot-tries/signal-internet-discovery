// Cloudflare Worker for Freebuff Sites: serve the Vite build output from dist/.
// Unknown non-asset paths fall back to index.html so React Router deep links work.
export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);

    if (response.status !== 404 || request.method !== 'GET') {
      return response;
    }

    const url = new URL(request.url);
    const isAsset = /\.[a-z0-9]+$/i.test(url.pathname);
    if (isAsset) {
      return response;
    }

    const fallback = new URL(request.url);
    fallback.pathname = '/index.html';
    fallback.search = '';
    return env.ASSETS.fetch(new Request(fallback.toString(), request));
  },
};
