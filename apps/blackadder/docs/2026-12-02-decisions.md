# Decisions for blackadder.yearl.uk

Date: 2 December 2026
Status: agreed in discussion and partly implemented. Supersedes the open
decisions in `2026-12-02-astro-integration-assessment.md` where they overlap.

## Decided

1. **Separate app.** The site is `apps/blackadder` in the `nebulous-nadir`
   monorepo, deployed to `blackadder.yearl.uk`. It has its own chrome; it does
   not inherit the yearl.uk/AstroSage layout. Shared tooling (pnpm, Astro,
   Pagefind, Wrangler) is fine.
2. **Fountain is canonical.** The `.fountain` files in this repository are the
   only transcription source. The archived `.md`/`.txt` copies are obsoleted by
   Fountain: they stay as provenance and are not edited.
3. **Parse, do not convert.** The build parses Fountain directly. No Fountain
   to Markdown conversion, no `<pre>` dump of the source.
4. **Licensing is the owner's call.** The transcription text is Stephen's work
   (with AI assistance); the underlying dialogue is a BBC/writers' work. The
   site carries a takedown notice in the footer of every transcript page; see
   `takedown-notice.md`. No advertising or monetisation.
5. **Video stays offline.** Full recordings remain local and out of git. The
   site may link out to YouTube or BBC programme pages, but not to
   iPlayer-only URLs. See `2026-12-02-watch-links.md`.
6. **Repository hygiene.** `galactic-gamma` and `nebulous-nadir` moved from
   `~/code/astro-sites` to `~/Projects`; `$NEWBLOG` was updated. The duplicate
   `~/code/astro-sites/salopst.github.io` was deleted after confirming it
   matched the `~/Projects` checkout.
7. **yearl.uk is detached from the AstroSage demo.** Demo links, comments
   repo, edit links, preview workflow, theme README, the showcase post and its
   test suite were removed. Local theme changes now ship with the site;
   upstream AstroSage updates are pulled deliberately, never silently.
8. **The Fountain parser is a fork.** Qwen forked a 2023 JavaScript
   Fountain parser and is correcting it against the house style. The site
   will use that fork, not the in-house parser proposed in the assessment;
   its tests and fixtures are the contract.
9. **yearl.uk posts use root slugs.** Canonical URLs are `/<slug>/`, matching
   the old yearl.us form, with the slug taken from `canonicalURL` when it is a
   bare path segment, otherwise from the filename without its date prefix.
   The old `/posts/<dated-file>/` URLs are no longer generated.

## Implementation status

Commits in `nebulous-nadir`:

- `b0ad194` detach yearluk from the AstroSage demo
- `b4b5c7e` configurable post base path and canonical slugs (astro-sage)
- `715d5d6` serve yearluk posts at root slugs
- `2120077` point 44 migrated post links at yearl.uk
- `97f75c9` emit 301s from the old `/posts/<dated>/` URLs via `dist/_redirects`

The branch was pushed by a later session; two further commits (`5c5d910`,
`9868f19`) followed it.

Verified: `pnpm build` passes; a post renders at `/gayatri-mantra/` with
canonical `https://yearl.uk/gayatri-mantra/` and OG image
`/gayatri-mantra/index.png`; RSS and sitemap use root URLs; a post without
`canonicalURL` derives its slug from the filename (`/fountain-cheatsheet/`).

## Follow-ups and open questions

- **Redirects are in place.** `scripts/legacy-redirects.mjs` writes 198
  Cloudflare `_redirects` rules at build time and fails if a destination is
  missing. Workers static assets support `_redirects`, so these are real 301s.
  The archive (`/archives/`) groups by year and month in the page itself and
  links to slugged posts, so no dated URLs are needed.
- **Search indexing.** Decide whether blackadder.yearl.uk is indexed; this
  drives robots, sitemap and how visible the copyright question is.
- **Takedown contact.** `stephen@yearl.us` is assumed in the draft notice.
- **Old GitLab/GitHub Pages links.** The old transcript path is dead; a
  redirect is only worth adding if links exist elsewhere.
- **Hugo housekeeping.** The old Hugo site (`salopst.github.io`, live at
  `salopst.yearl.us`) builds again; cleanup is on branch
  `chore/hugo-housekeeping` and PR #1. Pages is still configured for legacy
  branch builds, so the PR should only be merged after switching Pages source
  to GitHub Actions.
- **Prose repo restructure.** Still uncommitted (324 dirty paths); it must be
  committed before the site build can use a submodule or CI checkout.
- **Demo test suite.** The showcase suite is gone; the remaining
  `underscore.spec.ts` needs its control/draft fixtures restored or the suite
  removed. It fails today for that reason, not because of the URL change.

## Consequences for the build

- A `packages/fountain` parser/renderer and a catalogue manifest are needed;
  the site cannot rely on title-page parsing alone.
- Character pages, quizzes, images and season pages are site-owned content,
  not transcription content.
- Because post URLs are now root-level, the blackadder app should follow the
  same rule unless there is a reason not to; the astro-sage option is
  `posts.basePath`.

## Next commits

1. Prose repo: commit the restructure (season folders, archived originals,
   Fountain drafts, docs), no content edits.
2. Monorepo: scaffold `apps/blackadder` with layout and a static catalogue.
3. Monorepo: `packages/fountain` parser, renderer and fixtures/tests.
4. Monorepo: transcript collection, season and episode routes, status badges.
5. Monorepo: characters, images, quiz, Pagefind.
6. Monorepo: Wrangler config and the deploy workflow.
