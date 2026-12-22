// Polyptychon Worker: serves the Public Shelf at / and all static assets from ./dist.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/") {
      const shelf = new URL("/shelf.html", url);
      return env.ASSETS.fetch(new Request(shelf, request));
    }
    return env.ASSETS.fetch(request);
  },
};
