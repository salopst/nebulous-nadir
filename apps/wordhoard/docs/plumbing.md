# Plumbing

State on 21 Dec 2026:

- Lives inside `nebulous-nadir/apps/wordhoard/` alongside `yearluk`, `koine`, and `blackadder`.
- Build is dependency-free Python 3 (`tools/validate_tei.py` + `tools/build.py`):
  TEI P5 (`data/tei/`) + Common Room Tales (`data/tales.json`) + shared fonts from `../yearluk/public/fonts/` → `dist/`.
- Deployed on Cloudflare Workers static assets (`wrangler.jsonc`) at **https://wordhoard.yearl.uk** (`custom_domain: true`), with `/api/search?q=` in `src/index.js`.
- **Old English reference MCP:** [Eldertongue](https://eldertongue.com/mcp-server) (`https://eldertongue.com/mcp`, read-only Streamable HTTP, no auth) is configured in `~/.gemini/config/mcp_config.json` for verifying ~14,000 Old English lemmas, declension/conjugation paradigms, inflected forms, and *Bēowulf* citations when authoring TEI P5 entries or Common Room Tales.
- No database until the dictionary earns one. Static JSON + letter pagination is plenty at this size.
