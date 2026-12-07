# Astro integration assessment

Date: 2 December 2026
Status: migration started on 6 December 2026. The HTML prototype and site-specific material now live in `apps/blackadder`.
Scope: what exists today, what the site needs from the transcription set, and a recommended way to build `blackadder.yearl.uk` as an Astro app in the `nebulous-nadir` monorepo.

Read with: `site-architecture.md` (site intent), `deployment-plan.md` (current deploy sketch), `fountain-style-guide.md` (authoritative house style), `qwen.md` (transcription status).

## TL;DR

- Build `apps/blackadder` in `nebulous-nadir` as a fully static Astro 7 site, deployed to `blackadder.yearl.uk` as a Cloudflare Worker with static assets, the same pattern as `yearl.uk`. Expected hosting cost: $0.
- Keep `blackadder-transcripts` canonical. Do not convert Fountain to Markdown and do not copy content into the app. Consume `*.fountain` at build time through a small parser package, mounted into the app as a git submodule.
- Write a real Fountain renderer (semantic HTML + CSS), replacing the current `<pre>` dump. Freeze a documented subset of the house style and test the parser against all 27 files.
- The transcripts repo is mid-restructure: 21 of 27 Fountain files are untracked and HEAD still has the old flat layout. That restructure needs its own commit before the site build can be wired to it, otherwise CI and any clone will see the old world.
- Video is the only thing that could require a credit card. Recommend not hosting episodes; link out only where there is a definitive official source, and keep local files local.

## 1. What exists now

### Transcription set

| Category                    |      Count | Notes                                                              |
| --------------------------- | ---------: | ------------------------------------------------------------------ |
| Regular episodes            |         24 | Four series of six                                                 |
| Specials                    |          5 | Pilot, Cavalier Years, Christmas Carol, Back & Forth, Big Night In |
| Fountain files              |         27 | 26 item-level drafts plus a reviewed S01E05 variant                |
| Items with a Fountain draft |         26 | S02E04, S02E05, S02E06 have no draft yet                           |
| Archived originals          | per season | `.md`/`.txt` source copies under `archived-originals/`             |
| Character profiles          |         31 | Markdown + generated HTML, frontmatter already structured          |
| Images                      |     45 PNG | 84 MB total, no responsive derivatives                             |
| Quiz sets                   |          3 | Character, quotes, world trivia JSON                               |
| Local video                 |     ~16 GB | Excluded from git by the `**/*video*/` rule                        |

The working tree is 16 GB but `.git` is only 5.1 MB and HEAD tracks 78 files. CI and the deploy never see the video, which is correct.

Draft quality varies, as `qwen.md` already records. Points that matter for a site build:

- Three missing regular drafts (S02E04-06); sources exist in `archived-originals/`.
- Special 04 (*Back & Forth*) is a header and cast stub; special 05 (*The Big Night In*) is a scene outline with no dialogue. Specials 01-03 have full drafts.
- `s04e03-major-star.fountain` carries a single scene label because the archived source has only one; scene numbering is not usable as a progress indicator there.
- A style scan finds `---` or unspaced `--` in 17 Fountain files and non-ASCII punctuation in two (S01E03, S01E04). S01E01 also uses `Draft date:` for the broadcast date, which the style guide now forbids.
- Two S01E05 files exist (`...-witchsmeller-pursuivant.fountain` and `...-reviewed.fountain`). One must be declared canonical for the site.
- Inline notes are not all reader-facing: `[[series-01-theme-music.md]]` is a file reference, not an annotation. Notes need a render policy rather than being printed blindly.
- The set is mid-restructure: old flat paths are deleted in the working tree, new season folders and `archived-originals/` are untracked. HEAD contains 8 Fountain files, the working tree 27.

### Current site prototype

`html/` is a static catalogue plus generated pages:

- `scripts/build_site_data.py` (about 25 KB) generates transcript pages, character profiles, profile images, series pages and a search index.
- Transcript pages put the whole Fountain body in an escaped `<pre>`. Boneyards are stripped; nothing is parsed into scenes, cues or dialogue. This is a viewer, not a renderer.
- Search is a browser-side JSON index (`html/scripts/search.js`); quizzes are static JS + JSON; the catalogue and quiz hub are hand-written HTML.
- `html/styles/site.css` is a usable 1,072-line design (Playfair Display + Inter from Google Fonts, season cards, hero images). There is no dark theme and no theme switcher yet, although `site-architecture.md` requires both.
- `scripts/check_site_links.py` validates local links and lowercase asset names; there is no build manifest, test suite or lockfile.

The design and information architecture are ahead of the rendering. That is the gap Astro should close.

## 2. Why Astro, and what it does not fix

Astro buys:

- Content collections with schema validation, so a malformed title page fails the build instead of producing a silently wrong page.
- A real component model for the catalogue, season pages, character pages, quiz shell and shared chrome, replacing string-building in Python.
- `astro:assets` for the 84 MB of PNGs: responsive `srcset`, AVIF/WebP, and season hero montages generated at build time.
- Pagefind search and the existing static-site deployment pattern already proven on `yearl.uk`.
- One toolchain, one CI, one deploy mechanism across both sites.

Astro does not buy a Fountain renderer. No maintained JavaScript parser fits this house style: `fountain-js` (1.2.4) and `fountain-parser` (1.1.2) were last published in 2023, and neither knows the project's `!(...)` forced action, the `.SCENE` convention with season/special paths, or the project's use of boneyards for dramatis personae and credits. A small in-repo parser is lower risk than bending a stale dependency, and it doubles as the lint tool the transcription workflow needs.

## 3. Architecture options

| Option                           | Shape                                                                 | Verdict                                                                                                             |
| -------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| A. Status quo                    | Python generator writes `html/`, deploy that                          | Works today, but keeps string templates, no image pipeline, no schema, and two build systems                        |
| B. Astro app in monorepo         | `apps/blackadder` + `packages/fountain`; content mounted as submodule | Recommended                                                                                                         |
| C. Absorb the transcripts repo   | Move prose and Fountain into `nebulous-nadir`                         | Cleanest long-term, but couples transcription releases to site releases and rewrites a repo that is mid-restructure |
| D. Astro inside transcripts repo | New app next to `docs/`                                               | Self-contained, but duplicates the monorepo's tooling, CI and deploy knowledge and diverges from `yearl.uk`         |

Option B keeps the prose repository as the transcription workspace and the monorepo as the presentation workspace. If the split later becomes annoying, C is a mechanical follow-up: the app reads a directory either way.

## 4. Proposed design for option B

### 4.1 Repository layout

```
nebulous-nadir/
  apps/blackadder/
    astro.config.ts
    wrangler.jsonc
    src/content.config.ts        # transcripts, characters, seasons, quiz
    src/data/catalogue.ts        # authoritative item order and metadata
    src/pages/                   # index, seasons, episodes, characters, quiz, search
    content/blackadder/          # git submodule -> salopst/blackadder-transcripts
  packages/fountain/             # parser, renderer, lint CLI, fixtures/tests
```

Content access:

- Local development: the submodule at `apps/blackadder/content/blackadder` can be the working checkout, or `BLACKADDER_CONTENT` can point at `~/Projects/blackadder-transcripts` so transcription edits show up without a submodule commit.
- CI/deploy: `actions/checkout` with `submodules: recursive`. The transcripts repo is public (verified), so no deploy key is needed. If it ever goes private, the alternative is a read-only token in the build job.
- Avoid vendoring a copy: it creates a second source of truth and guarantees drift.

### 4.2 Fountain pipeline

1. **Loader.** A custom Astro content loader globs `**/*.fountain`, parses each file, and returns one entry per item. Path gives the identifier (`s01e01`, `special-03`); the title page gives the text metadata; the catalogue manifest gives order, broadcast date and display title.
2. **Parser.** `packages/fountain` parses the house subset:
   - title page, including repeated `Credit:`/`Author:` pairs;
   - boneyards (`/* ... */`) with labelled blocks: set header, transcription notes, dramatis personae, closing credits;
   - `=` synopsis;
   - forced scene headings (`.SCENE n - LOCATION - TIME`);
   - action, forced action (`!(...)`), character cues with extensions, parentheticals, dialogue;
   - lyrics (`~`), centred text (`>...<`), transitions, notes (`[[...]]`).
   Dual dialogue (`^`) and page breaks are not currently used and can be deferred, but should fail loudly rather than silently mis-render.
3. **Renderer.** Semantic HTML (`<section class="scene">`, `<p class="cue">`, `<p class="dialogue">`, `<p class="parenthetical">`, `<aside class="note">`) styled by CSS. Keep the source string for a "view Fountain" link, but never render it as the primary view.
4. **Lint CLI.** `fountain lint <paths>` checks ASCII, the spaced-hyphen rule, scene numbering, required title-page fields, boneyard labels, blank-line boundaries and duplicate IDs. This is useful to transcription work independently of the site and should run in CI.
5. **Manifest.** `src/data/catalogue.ts` holds season, episode, kind (episode/special), ordering, broadcast date, BBC programme URL and status (draft/outline/missing). Parsing those from inconsistent title pages would be fragile; the style guide already says broadcast date, file number and catalogue number are separate facts.

### 4.3 Routes

- `/` catalogue: four season cards plus specials.
- `/s01/` … `/s04/` season pages with theme colour, hero montage, episode list and cast.
- `/s01/e01/` … episode pages; `/specials/<slug>/` for specials (a one-off model, not a season).
- `/characters/` index and `/characters/<slug>/` profiles; images cycle when a character has several.
- `/quiz/`, `/search/`, `/images/`, `/about/`.
- Draft/outline items get a visible status badge. A missing Fountain draft gets a catalogue entry that says "in progress", never invented content.

### 4.4 Content collections

- `transcripts`: title-page data plus parsed scenes, cast and credits, keyed by item ID.
- `characters`: the 31 Markdown files, schema from their existing frontmatter, plus image references resolved through `astro:assets`.
- `seasons`: site-owned Markdown (hero text, theme colour), not transcription-owned.
- `quiz`: the three JSON sets, validated at build.
- Images live with the site; transcription assets stay in the prose repo.

Search: Pagefind over built pages. It replaces `search.js` and indexes characters and season pages as well as transcripts. If the custom search UI must be preserved, style Pagefind's UI rather than maintaining a second index.

### 4.5 Video

Videos are excluded from git and must not be deployed as-is. Options:

1. Omit video in v1. Cheapest and safest.
2. Link out only to definitive sources (official BBC/YouTube), stored as a URL field in the manifest.
3. Host excerpts on Cloudflare Stream or R2. This is the only realistic cost and it raises the copyright question from "transcript" to "audiovisual reproduction".

Recommendation: option 1 for launch, with the manifest field in place for option 2 later.

## 5. Deployment and cost

| Item                 | Choice                                                                | Cost                                                         |
| -------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------ |
| Hosting              | Cloudflare Worker, static assets, custom domain `blackadder.yearl.uk` | $0 (static asset requests are not billed; recheck at launch) |
| Domain               | Already owned, zone already on Cloudflare for `yearl.uk`              | $0                                                           |
| CI                   | GitHub Actions: build monorepo with submodules, `wrangler deploy`     | $0 for a public repo                                         |
| Search               | Pagefind at build                                                     | $0                                                           |
| Analytics (optional) | Cloudflare Web Analytics, cookieless                                  | $0                                                           |
| Video (optional)     | Stream/R2                                                             | Paid; avoid at launch                                        |

This should not need a credit card unless video hosting or a paid Cloudflare plan becomes necessary. The one operational prerequisite is a `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit) and `CLOUDFLARE_ACCOUNT_ID` in the `nebulous-nadir` repository secrets, the same pattern the theme's preview workflow already uses.

Deploy path recommendation: GitHub Actions rather than Cloudflare's Git integration, because the build needs two repositories and the monorepo already has CI. Cloudflare Workers Builds can probably do it, but submodule handling is an unnecessary unknown.

## 6. Risks and open issues

1. **Uncommitted restructure (blocking).** 324 dirty paths, 21 untracked Fountain files, HEAD still on the old layout. Needs a deliberate commit in the prose repo before any submodule or CI work. I have not touched it.
2. **Content status.** Three missing episodes, one outline-only special, one stub. The site must publish status honestly and must not imply review completion.
3. **Parser scope.** The house style is precise but still moving (scene-heading format is an unresolved portability question in the guide). Freeze the supported subset in `packages/fountain/README.md`, and make unsupported syntax an error, not a guess.
4. **Copyright.** The transcription text is the author's work, but the underlying dialogue is a BBC/writers' dramatic work. Publishing complete scripts publicly carries takedown and jurisdictional risk. This is a decision for the owner, not a technical blocker. Practical mitigations: a rights/attribution page, no advertising or monetisation, a working takedown contact, and an explicit decision on search-engine indexing. Not legal advice.
5. **Images.** 84 MB of 1-3 MB PNGs will hurt mobile performance if served directly. The Astro image pipeline fixes it, but season hero montages should be composed at build time rather than shipping five full-size images per page.
6. **Duplicate and ambiguous sources.** S01E05 has two drafts; series 1 has a catalogue-order versus transmission-order trap that the style guide documents. The manifest must encode the decision once.
7. **Submodule friction.** Mitigated by the local `BLACKADDER_CONTENT` override; document it in the app README.

## 7. Decisions requested

| ID  | Decision                                                  | Recommendation                                                                                     |
| --- | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| D1  | Architecture: A, B, C or D                                | B                                                                                                  |
| D2  | Content access: submodule, sibling path, or vendored copy | Submodule + local override                                                                         |
| D3  | Commit the transcripts restructure now?                   | Yes, as its own commit, before site wiring                                                         |
| D4  | v1 scope                                                  | Transcripts + seasons + characters first; quiz, images gallery and search next                     |
| D5  | How to render `[[notes]]`                                 | Reader-facing notes as margin/aside notes; file references and research notes only in the boneyard |
| D6  | Video                                                     | Omit at launch; external links later                                                               |
| D7  | Rights and indexing                                       | Public, indexed, rights page, no ads; revisit if that changes                                      |

## 8. Proposed first commits

For local review, in order. Each is small enough to read as a diff and run with `pnpm --filter blackadder dev`.

1. **Prose repo (separate approval):** commit the restructure only: season folders, `archived-originals/`, Fountain drafts, docs. No content edits.
2. **`chore(blackadder): scaffold app`**: Astro app, layout, tokens carried from `site.css`, catalogue from a hand-written manifest, no transcripts yet. Review the visual shell at 375/768/1280 px.
3. **`feat(fountain): parser and fixtures`**: parser, renderer component, lint CLI, tests over all 27 files. No site integration yet; review the AST and a rendered sample episode.
4. **`feat(blackadder): transcript collection and pages`**: loader, episode/season/special routes, status badges, cast/credits from boneyards. Review a full episode page.
5. **`feat(blackadder): characters, images, quiz, search`**: collections, image pipeline, Pagefind.
6. **`chore(blackadder): deployment`**: `wrangler.jsonc`, GitHub Actions workflow, custom domain runbook.

## 9. Questions for the owner

1. Does `blackadder-transcripts` stay public? It affects CI, submodules and how much of the site can be previewed from a fork.
2. Is `blackadder.yearl.uk` the final hostname, or is a `yearl.us` alias also wanted? The old GitHub Pages path currently 301s to a dead `salopst.yearl.us/blackadder-transcripts/`, so there is no live URL equity to preserve, but a redirect is cheap if old links exist elsewhere.
3. Should the site be indexed by search engines? This changes robots, sitemap and the visibility of the copyright question.
4. Who owns the site chrome after launch: the monorepo (Astro changes) or the transcription repo (content changes)? The proposed split assumes content edits never require an Astro change.
