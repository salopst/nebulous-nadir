# Blackadder site workspace

This directory contains the HTML prototype and site-specific material moved from `salopst/blackadder-transcripts` on 6 December 2026.

## Layout

- `html/` — static catalogue, character pages, transcript pages, quiz prototype, images, styles and generated AST/validation files.
- `scripts/` — AST generation, static build, link checks and AST tests.
- `docs/` — architecture, migration, deployment, rights and style documents.
- `transcript-manifest.md` — canonical episode/special ordering and paths.
- `content/blackadder/` — reserved for the clean `salopst/blackadder-transcripts` clone or submodule. This directory does not yet exist and was not created by the move.

The transcription repository remains the editorial source of truth. Do not edit generated HTML or AST JSON as if it were source material. Fountain supplies the editorial text; AST is the build input; FDX is a separate interchange/export format.

## Build and verify

From `apps/blackadder`:

```sh
BLACKADDER_CONTENT=/path/to/blackadder-transcripts python3 scripts/build_site_data.py
python3 scripts/check_site_links.py
python3 scripts/test_ast_site.py
```

`BLACKADDER_CONTENT` defaults to `content/blackadder` in this directory. Set it to the clean transcript clone or the current working checkout when testing.

The AST toolchain defaults to the sibling `fountain-conformance` and `fountain-js` repositories under `/home/salopst/Projects`. Override with:

- `FOUNTAIN_CONFORMANCE_CLI` — path to the conformance CLI JavaScript file.
- `FOUNTAIN_JS_PATH` — path to the parser adapter JavaScript file.

The current move was not committed or pushed. The next Astro implementation phase should use `docs/2026-12-04-astro-migration-plan.md`.

## Blue-sky material

See `docs/2026-12-07-blue-sky-riff-list.md` for optional, uncommitted fun ideas: deterministic quote of the day, turnip ratings, character Top Trumps, Mrs Miggins' recipe book, Ask the Wisewoman, Ask Doctor Leech, Prince George's fashion guide, the Historical Accuracy Department, and clearly labelled alternative-history experiments.
