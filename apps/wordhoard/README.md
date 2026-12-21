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

## Reader checks

Run `pnpm test` in this directory with the workspace Playwright
installation and Chromium. The test rebuilds temporary copies with two
heading levels and checks the senses, localities and quotations for *nesh*
in both the reader and the local search API.

The build resolves `<odd-…>` markers in `site/app.js` using the tag and
optional class from `odd-pm.json`. For example, `<odd-form-lemma>` selects
the form rule with predicate `@type='lemma'`. The compiler supports the
card template's named elements and form types. It does not evaluate general
XPath or preserve inline markup within extracted prose.

In `entries.json`, each item in `senses` owns its definition, places and
examples. Entry-level places and examples remain separate. The combined
`definition` is available for text-only consumers.

## Deploying (later)

Cloudflare Workers with static assets; see `wrangler.toml` and
`docs/plumbing.md`. Nothing is deployed yet, and no account is connected.
