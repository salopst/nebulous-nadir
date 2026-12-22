// Polyptychon Worker: serves the Public Shelf at / and all static assets from ./dist.
const INDEX_ROUTES = {
  "/": "/shelf.html",
  "/scholia": "/scholia/index.html",
  "/scholia/": "/scholia/index.html",
  "/patristics": "/patristics/index.html",
  "/patristics/": "/patristics/index.html",
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const mapped = INDEX_ROUTES[url.pathname];
    if (mapped) {
      return env.ASSETS.fetch(new Request(new URL(mapped, url), request));
    }
    return env.ASSETS.fetch(request);
  },
};
