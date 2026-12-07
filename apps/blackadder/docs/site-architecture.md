# Static site structure

The website is a static site rooted at `html/`.

- `html/index.html` is the episode and specials catalogue.
- `html/transcripts/` contains generated transcript reading pages. Existing Fountain files are the transcript sources; catalogue entries without a Fountain source show an explicit in-progress page.
- `html/characters/*.md` contains character biography sources. `html/characters/profiles/` contains generated HTML views that link back to their Markdown source and any existing image.
- `html/images/` contains lowercase PNG artwork and an image gallery.
- `html/quiz/` contains the quiz hub and quiz experiences; `html/quiz/data/` stores question sets.
- `html/search/` contains the search page and generated local search index.
- `html/styles/` holds the shared site layer plus quiz and Fountain presentation layers. JavaScript lives in `html/scripts/`.
- `scripts/build_site_data.py` generates transcript pages, character profile pages, and the local search index from the canonical sources.
- `scripts/check_site_links.py` checks local links, fragments, CSS assets, Markdown links, and lowercase filenames.
- Transcript reading pages are rendered from validated AST rather than raw Fountain text. For each existing item draft, `scripts/ast_site.py` generates `html/transcripts/<key>.ast.json` and `<key>.validation.json`, and `scripts/build_site_data.py` renders semantic scenes, dialogue, notes, boneyards, and search text from that AST.
- The AST toolchain uses sibling `fountain-conformance` and `fountain-js` repositories. Override its defaults with `FOUNTAIN_CONFORMANCE_CLI` and `FOUNTAIN_JS_PATH` when necessary. Build both sibling repositories before running the site build.
- `scripts/test_ast_site.py` tests AST rendering, search extraction, and CLI generation.

After editing Fountain or character Markdown sources, run:

```sh
python3 scripts/build_site_data.py
python3 scripts/check_site_links.py
```

To try the site locally, build first and serve the output directory over HTTP:

```sh
python3 scripts/build_site_data.py
python3 -m http.server 8000 --directory html
```

Then open `http://localhost:8000/`. The browser search and quiz data fetches need HTTP; opening the HTML files directly with a `file://` URL will not exercise those features.

Generated pages should be treated as build output. Edit the Fountain and Markdown source files, then rebuild them.

https://wiserwalk.com/saints/irenaeus-of-lyons/ is the sort of model and look and feel for each character's page. Quotes by ot to chem can be taken from the transcripts.

each character should have a page for themselves, and a representative image sized accoringly. Some charcters have more that one image. Cycle though them. If no image, leave blank or a big red circle with a diagon line though it indicating not yet available.

General video links should be to local files unless a deinitve youtube page can be found (not a search)-- we need a cutsey icon for local video links.

Each character belongs to a season. each season has a theme colour.

season pages should have a hero image kinda like the home page, a mosaic/montage constructed from n images. all images not site assets live in one directory.

 we should perhaps give some consideration to making these astro pages for easier maintenance.

 any notes re work and work plans should be made in this doc directory. fountain-style-guide.md must not be modified without permission.

 it is essential had every page share the same css.. with whatever overlays are needed for specific parts of the site, for example quizzes. The site mst be responsive to all screen types and sizes.

 A dark theme and theme switcher should exist

 if we find that character MD files is inefficient, consider a JSON data store for each char.

 we increment verions in points (1 decimal)  1.0, 1.2... 1.9 at n.9 we stop and review bfore n.0 when files may be pushed.

 when it comes to tech choices we optimize for simplity and completeness and correctness.

 recensions to this file should be additions. deletions should be marked off when a task has been processed.

 tihs file to be read in conuction with other files in the doc directoty.

 plan for incorporation of theme music -- however generated. Probably from the video files. blackadder II has different themes for each episode. unsure about some of the others.

 All fountain files to be as consistent as possible. This is a hard requirement.

## Recension: relocation to `apps/blackadder` (6 December 2026)

- The prototype moved from `salopst/blackadder-transcripts/html` to `apps/blackadder/html`, with `scripts/`, `docs/` and `transcript-manifest.md` beside it. Relative prototype paths now resolve from `apps/blackadder`.
- `BLACKADDER_CONTENT` supplies the clean transcript checkout for the build; the reserved default is `apps/blackadder/content/blackadder`. No transcript clone or submodule has been created by this relocation.
- The prototype build is verified with `python3 scripts/test_ast_site.py`, `python3 scripts/build_site_data.py`, and `python3 scripts/check_site_links.py` (1,225 local references across 76 HTML pages pass).
