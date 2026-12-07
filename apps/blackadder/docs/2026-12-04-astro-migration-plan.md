# Astro Migration Plan — `blackadder.yearl.uk`

Date: 4 December 2026
Status: active implementation plan. Prototype relocation to `apps/blackadder` completed on 6 December 2026; the transcript clone/submodule is not yet populated.
Supersedes: `html/fountain-presentation-proposal.md` (removed)
Merges & updates: `docs/2026-12-02-astro-integration-assessment.md`, `docs/2026-12-04-fan-site-and-astro-quiz-notes.md`, `docs/site-architecture.md`, `docs/deployment-plan.md`

---

## 1. Architectural Decisions (Merged & Updated)

1. **Repo split (Option B from 2 Dec assessment):**
   - `salopst/blackadder-transcripts` remains the canonical prose/transcription repo (`*.fountain`, `html/characters/*.md`, `docs/`). Local video stays excluded from git.
   - `nebulous-nadir/apps/blackadder` is the static Astro site, mounting `blackadder-transcripts` as a git submodule at `content/blackadder` (with a local `BLACKADDER_CONTENT` env override for live dev against `~/Projects/blackadder-transcripts`).
2. **AST-only transcript boundary (supersedes "build a custom `packages/fountain` parser"):**
   - Do **not** build a duplicate Fountain parser inside Astro, and do **not** port `html/fountain-presentation/scripts/postprocess.py` (which targeted a mismatched `nodes`/`text` draft schema).
   - `fountain-conformance` + `fountain-js` already produce schema-valid AST v1.0 (`elements`, ordered `titlePage`, `content.spans`, `content.notes`) and `*.validation.json` reports (proven by `scripts/ast_site.py`).
   - Enforce **House Style v2.4** (`docs/fountain-style-guide.md`, rules `FH-001`–`FH-067`) via `scripts/lint_fountain_v24.py` alongside `fountain-conformance`: preserve `Status:`, `assembled from:`, `verified against:`, `Showings:`, `[[VARIATION]]`/`[[INSULT]]`/`[[NOTE]]` classes, and read append-only `<basename>.history.md` sidecars where present.
   - Astro's transcript content loader invokes `fountain-conformance` (or reads pre-built validated AST JSON) and passes typed AST v1.0 objects into `<FountainScript.astro>`.
3. **Single canonical transcript route with live Linen / Clean Web toggle:**
   - Do **not** emit duplicate HTML pages (`typewritten.html` + `traditional.html`).
   - Render one semantic `<article class="screenplay" data-script-theme="linen | web">` inside `BaseLayout.astro`, scoped to the script container (never `body.linen` / `body.web`, so site chrome and dark/light themes remain intact).
   - Port the proven AST-to-HTML mapping from `scripts/ast_site.py` (preserving `#scene-N` `<section>` anchors, rich `spans`, ordered `titlePage`, `<details class="boneyard">`, `.dual-dialogue` grid, `.show-notes` toggle) and combine it with the visual themes in `html/fountain-presentation/css/{linen,web}.css`, mobile collapse from `html/styles/fountain.css`, and `@media print` + `<div class="page-break" data-page-break="true">` rules from `html/fountain-presentation/css/base.css`.
4. **Unified design tokens & composable chrome:**
   - One global `src/styles/tokens.css` imported by `BaseLayout.astro`: palette, light/dark themes, era accents (`medieval`, `elizabethan`, `regency`, `ww1`, `specials`), typography, radii, and spacing.
   - Self-hosted fonts (zero Google Fonts runtime requests):
     - UI/display: `Playfair Display` + `Inter` (via `@fontsource/playfair-display`, `@fontsource/inter`).
     - Screenplay: `Courier Prime` (**SIL OFL 1.1**, 400/700 normal & italic) + `Special Elite` (**Apache 2.0**, 400) — WOFF2 files and licence texts already staged in `html/fountain-presentation/fonts/` (and installable via `@fontsource/courier-prime` and `@fontsource/special-elite` in Astro).
5. **Single unified quiz system:**
   - Retire the provisional split between `quiz.html`/`quiz.css` and `interactive-quiz.html`/`interactive-quiz.css` (and drop its duplicate broadsheet `:root` tokens and 3 extra Google Fonts).
   - Consolidate all questions into one Zod-validated `quizzes` Content Collection, rendered through `BaseLayout.astro` + shared `EraFilterBar.astro` + a thin `<blackadder-quiz>` Web Component / Astro island (`client:visible`), keeping the *Inquisition* copy, career ledger, and rank ladder, and deep-linking explanations straight to `#scene-N` transcript anchors and `/characters/<slug>/`.
6. **Hosting & video:**
   - Static Cloudflare Worker (`wrangler.jsonc`) at `blackadder.yearl.uk`, deployed via GitHub Actions with `submodules: recursive`. Expected cost: **$0**.
   - Video omitted at launch; manifest includes an optional official external watch-link field (`docs/2026-12-02-watch-links.md`).
   - Pagefind replaces the custom client-side `search-index.json` + `search.js`.

---

## 2. Current Content Inventory (as of 4 December 2026)

| Category | Current State | Migration Action |
|---|---|---|
| Regular episodes (24) | 21 drafts present; S02E04–06 missing (sources in `archived-originals/`) | Manifest declares canonical source per episode; missing items render honest "in progress" cards |
| Specials (5) | Pilot, Cavalier Years, Christmas Carol (verified), Back & Forth (rev 0.7 source-assembled), Big Night In (outline) | Render under `/specials/<slug>/` with explicit status badges from AST/manifest |
| Character profiles | 34 Markdown files (`s01`–`s04` + `special-03` Future Blackadder, Queen Victoria, Prince Albert) + `roster-extras.json` | Astro `characters` collection with Zod schema supporting `nickname: string \| string[]`; merge `roster-extras.json` or mark as catalogue-only entries |
| Images | 45+ PNG/JPEG assets (~84 MB, 4 uppercase filenames in `html/images/` still need lowercasing) | Process through `astro:assets` (AVIF/WebP + responsive `srcset`); build season hero montages at build time |
| Screenplay fonts | `courier-prime-*.woff2` (SIL OFL 1.1) + `special-elite-regular.woff2` (Apache 2.0) staged in `html/fountain-presentation/fonts/` | Install `@fontsource/*` in `apps/blackadder` or serve from `public/fonts/` with licence notices retained |
| Quizzes | 3 JSON sets + inline 36-question pool in `interactive-quiz.js` | Merge & deduplicate into `src/data/quizzes/` validated by Zod against `transcripts` and `characters` |

---

## 3. Target Repository Layout (`nebulous-nadir`)

```text
nebulous-nadir/
  apps/blackadder/
    astro.config.ts
    wrangler.jsonc
    src/
      styles/
        tokens.css              # single source of truth: palette, light/dark, eras, type, radii
        screenplay.css          # container-scoped .screenplay[data-script-theme="linen"|"web"], print, mobile
      layouts/
        BaseLayout.astro        # <html>, <head>, tokens.css, SiteHeader, <slot />, SiteFooter
      components/
        SiteHeader.astro
        SiteFooter.astro
        PageHeader.astro
        EraFilterBar.astro      # shared across /characters/ and /quiz/ (canonical era keys)
        fountain/
          FountainScript.astro  # typed AST v1.0 renderer (ported from scripts/ast_site.py)
          FountainToolbar.astro # Linen|Web toggle, Show/Hide Notes, Print, raw/AST links
        quiz/
          QuizShell.astro       # static masthead & rules
          QuizRunner.ts         # thin client island / <blackadder-quiz> custom element
      content.config.ts         # transcripts (AST loader), characters, seasons, quizzes
      data/
        catalogue.ts            # authoritative episode/special order, broadcast dates, status, canonical paths
      pages/
        index.astro
        [series]/index.astro    # /s01/ .. /s04/
        [series]/[ep].astro     # /s01/e01/ ..
        specials/[slug].astro
        characters/index.astro
        characters/[slug].astro
        quiz/index.astro
        search/index.astro      # Pagefind UI styled with tokens.css
        about/index.astro       # provenance, rights/attribution, takedown contact
    content/
      blackadder/               # git submodule -> salopst/blackadder-transcripts
```

---

## 4. Phased Migration Checklist

### Phase 0 — Pre-flight in `blackadder-transcripts` (before submodule wiring)
- [x] Fix the 4 uppercase image filenames in `html/images/` (`S01-*.png`, `S01-*.jpeg`), convert JPEGs to PNG, and rebuild `html/images/index.html` (`scripts/check_site_links.py` passes with 0 errors).
- [x] Single canonical S01E05 file retained (duplicate removed).
- [ ] Commit the repo restructure (season folders, `archived-originals/`, Fountain drafts, character profiles, docs) as clean, reviewable commits on `main`.

### Phase 1 — Scaffold `apps/blackadder` & Shared Design System
- [ ] Create `apps/blackadder` with Astro, `wrangler.jsonc`, and `content/blackadder` submodule (+ `BLACKADDER_CONTENT` env override).
- [ ] Extract `src/styles/tokens.css` from `html/styles/site.css` with full light/dark theme variables and canonical era keys (`medieval`, `elizabethan`, `regency`, `ww1`, `specials`).
- [ ] Build `BaseLayout.astro`, `SiteHeader.astro`, `SiteFooter.astro`, `PageHeader.astro`, `EraFilterBar.astro`, and `src/data/catalogue.ts`.
- [ ] Self-host `Playfair Display`, `Inter`, `Courier Prime` (OFL 1.1), and `Special Elite` (Apache 2.0).
- [ ] Verify layout shell at 375 / 768 / 1280 px in both light and dark modes.

### Phase 2 — Fountain AST Loader & Presentation Layer
- [ ] Implement the Astro `transcripts` content loader calling `fountain-conformance` (failing the build on error-severity diagnostics; surfacing warnings on a build report / validation link) and verifying v2.4 conformance (`FH-056`, `FH-063`: boneyard extraction + `Status:`/`Notes:` sub-field preservation).
- [ ] Port `scripts/ast_site.py` into `<FountainScript.astro>` with full AST v1.0 TypeScript types:
  - Ordered `titlePage` rendering (including `Status:`, `assembled from:`, `verified against:`, `Showings:`)
  - `<section class="scene" id="scene-N">` anchors
  - Rich text `spans` (`bold`, `italic`, `underline`, `<br>`) and inline/block `.note` tagged by class (`VARIATION`, `INSULT`, `NOTE`; hidden by default; revealed by `.show-notes`)
  - `<details class="boneyard">` (collapsed by default; `SET HEADER`, `DRAMATIS PERSONAE`, verbatim `CLOSING CREDITS`) plus optional link/tab to `<basename>.history.md`
  - `.dual-dialogue` CSS Grid + `<div class="page-break" data-page-break="true">`
- [ ] Implement container-scoped `screenplay.css` (`[data-script-theme="linen"]` and `[data-script-theme="web"]`) with responsive mobile collapse and clean `@media print` output.
- [ ] Build `<FountainToolbar.astro>` (`Linen | Web` persisted in `localStorage`, `Show Notes`, `Print`, raw `.fountain` / `.ast.json` / `.validation.json` links).
- [ ] Build `/`, `/s01/`–`/s04/`, `/s01/e01/`–`/s04/e06/`, and `/specials/<slug>/` routes with honest status badges.

### Phase 3 — Characters & Image Pipeline
- [ ] Wire `characters` Content Collection over `content/blackadder/html/characters/*.md` with Zod schema (`role: z.array(z.string())`, `nickname: z.union([z.string(), z.array(z.string())]).optional()`, `era: z.enum([...])`).
- [ ] Migrate images through `astro:assets` (AVIF/WebP + responsive `srcset`) and compose season hero montages at build time.
- [ ] Cross-link character profiles <-> episode appearances and transcript speaker cues where unambiguous.

### Phase 4 — Unified Composable Quiz Island
- [ ] Merge `html/quiz/data/*.json` and the inline pool in `interactive-quiz.js` into one Zod-validated `quizzes` Content Collection.
- [ ] Add optional `sourceRef` (`episodeId`, `scene`, `characterSlug`) validated at build time so answer explanations link directly to `#scene-N` and character pages.
- [ ] Build `/quiz/` using `BaseLayout.astro` + shared `EraFilterBar.astro` + a lightweight `<blackadder-quiz>` island (`client:visible`) retaining the *Inquisition* voice, career ledger, and rank ladder — styled exclusively with `tokens.css`.

### Phase 5 — Search, Rights & Polish
- [ ] Integrate **Pagefind** post-build over rendered HTML (transcripts, characters, series, specials), styling its UI with `tokens.css`.
- [ ] Add `/about/` covering project provenance, canonical sources (*Whole Damn Dynasty* vs. aired recordings), font licences (OFL 1.1, Apache 2.0), non-commercial notice, and takedown contact (`docs/takedown-notice.md`).
- [ ] Run accessibility, print-preview (both Linen and Clean Web), and link-integrity checks.

### Phase 6 — Cloudflare Worker Deployment
- [ ] Configure GitHub Actions in `nebulous-nadir`: `actions/checkout` with `submodules: recursive`, build `fountain-conformance` + `apps/blackadder`, run Pagefind, deploy via `wrangler deploy`.
- [ ] Set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets and bind `blackadder.yearl.uk`.
- [ ] Configure `robots.txt` (`index, follow`) and sitemap for `blackadder.yearl.uk`.

---

## 5. Decisions & Remaining Open Item Before Phase 1

1. **Indexing (decided):** Public & search-engine indexed (`index, follow`) with `/about/` rights/takedown notice.
2. **Hostname (decided):** Primary `blackadder.yearl.uk` (`yearl.us` is the legacy Hugo implementation).
3. **AST build strategy in CI (open):** Run `fountain-conformance` live during Astro's build (requires building/installing `fountain-conformance` in CI) or commit generated `*.ast.json` artifacts in `blackadder-transcripts`? *(Running `fountain-conformance` at build time avoids committing derived JSON and guarantees ASTs never drift from `.fountain` sources.)*
