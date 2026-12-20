# Plumbing

State on 19 Dec 2026:

- Local git repo only. No remote, no GitHub connection, no Cloudflare
  connection, nothing deployed.
- Build is dependency-free Python 3: TEI -> `dist/index.html` +
  `dist/entries.json`.
- Intended deploy: Cloudflare Workers static assets (`wrangler.toml`),
  Worker in `src/index.js` serving assets plus `/api/search?q=`.
  Wrangler is not installed here yet; `npx wrangler` or a devDependency
  will do when deployment is actually wanted.
- No database until the dictionary earns one. Search over the built JSON
  is plenty at this size.
