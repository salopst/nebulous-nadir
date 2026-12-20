# Wordhoard

Old English and dialect words, with Salop kept as its own section.

The finished dictionary is **TEI P5**. Wordhoard is the reading view built
from that source, not the edition itself.

## Layout

- `data/tei/` — TEI P5 source, the thing that lasts. Salop sample:
  `data/tei/salop/salop-sample.tei.xml` (Jackson's *Shropshire Word-Book*,
  1879, pp. 218–219; uncertain readings flagged, not tidied away).
- `tools/` — validation and build scripts. No dependencies beyond Python 3.
- `site/` — static reading view sources.
- `src/` — Cloudflare Worker: serves the built site and a small search API.
- `docs/` — editorial and plumbing notes.

## Commands

```sh
python3 tools/validate_tei.py   # check the TEI parses and entries are sane
python3 tools/build.py          # TEI -> dist/ (index.html + entries.json)
```

## Deploying (later)

Cloudflare Workers with static assets; see `wrangler.toml` and
`docs/plumbing.md`. Nothing is deployed yet, and no account is connected.
