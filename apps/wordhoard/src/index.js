// Wordhoard Worker: static reading view + tiny search over built entries.
// Deploy later with Wrangler; nothing is connected yet.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/search") {
      const q = (url.searchParams.get("q") || "").toLowerCase();
      const res = await env.ASSETS.fetch(new URL("/entries.json", url));
      const entries = await res.json();
      const hits = q
        ? entries.filter((e) =>
            JSON.stringify(e).toLowerCase().includes(q))
        : entries;
      return Response.json({ q, count: hits.length, hits });
    }
    return env.ASSETS.fetch(request);
  },
};
