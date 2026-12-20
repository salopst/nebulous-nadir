// Koine Worker: paperSage reading view + accent-insensitive lookup API.
function stripGreek(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/lookup") {
      const q = stripGreek(url.searchParams.get("q") || "").trim();
      const [mounceRes, wotdRes] = await Promise.all([
        env.ASSETS.fetch(new URL("/mounce-cards.json", url)),
        env.ASSETS.fetch(new URL("/wotd.json", url)),
      ]);
      const mounce = await mounceRes.json();
      const wotd = await wotdRes.json();
      const hits = q
        ? mounce.filter((c) =>
            stripGreek(`${c.lexeme} ${c.gloss_en} G${c.strongs}`).includes(q)
          )
        : mounce.slice(0, 25);
      return Response.json({
        q,
        count: hits.length,
        wotdCount: wotd.length,
        hits: hits.slice(0, 50),
      });
    }
    return env.ASSETS.fetch(request);
  },
};
