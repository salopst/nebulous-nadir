# yearluk — Qwen Code Guide

## Scope

This file applies to `apps/yearluk`, the Astro application for **yearl.uk**. It is part of the `nebulous-nadir` pnpm monorepo; the repository root is two directories above this app.

Also follow the repository-level `AGENTS.md`. In particular, start the Astro development server in background mode and consult the relevant Astro documentation before changing routing, components, content collections, styling, or internationalization.

## Project Overview

- **Purpose:** A readability-focused personal blog containing a large archive of dated Markdown/MDX posts and standalone pages.
- **Framework:** Astro 7 with strict TypeScript and ES modules.
- **Theme/engine:** The workspace package `astro-sage` supplies the site's routes, layouts, and main blog behavior.
- **Rendering:** Fully static. `astro build` writes the site to `dist/`; Pagefind then indexes that output for search.
- **Content:** Astro content collections loaded from local Markdown/MDX files, with an app-specific Zod schema.
- **Customization:** Local styles, an Astro integration, Vite aliases/plugins, and component overrides customize `astro-sage` without putting all site-specific behavior in the shared package.
- **Testing:** Playwright end-to-end tests run against both a production preview and the development server.
- **Deployment:** Wrangler is available, and the root `deploy:demo` script currently builds and deploys this `yearluk` app despite its name.

## Repository Layout

| Path | Purpose |
| --- | --- |
| `astro.config.ts` | Wires `astro-sage`, local styles, and Vite overrides; sets the canonical site URL. |
| `sage.config.ts` | Site metadata, homepage copy, comments, pagination, feature flags, edit links, search, and social links. |
| `src/content.config.ts` | Exports the active Astro content collections using the local collection factory. |
| `src/lib/yearluk-content.ts` | Defines the app-specific `posts` and `pages` loaders and Zod schemas. |
| `src/content/posts/` | Dated blog posts, post templates/fixtures, and colocated post assets. |
| `src/content/pages/` | Standalone content pages such as the About page. |
| `src/overrides/` | Local replacements for theme components, including `Header.astro`. |
| `src/components/` | App-local Astro components. |
| `src/styles/local/` | Local tokens, fonts, prose rules, and the stylesheet entry point. |
| `src/data/` | Strong's Greek, Hebrew, and Latin datasets. |
| `src/lib/` | Content and Strong's helper modules. |
| `integrations/local-styles.ts` | Astro integration that installs the app's local styles. |
| `vite-plugins/sage-overrides.ts` | Vite plugin connecting local theme overrides. |
| `scripts/validate-frontmatter.ts` | Standalone frontmatter-validation utility. |
| `public/` | Static files served as-is, including the favicon and default OG image. |
| `tests/` | Playwright tests against the built site served by `astro preview`. |
| `tests-dev/` | Playwright tests against `astro dev`, including draft-preview behavior. |
| `.astro/` | Generated Astro types and metadata; do not hand-edit. |
| `.sage-cache/` | Generated diagram/cache data; do not treat it as source content. |

There is no app-local `src/pages/` tree in the current layout. Routing is primarily supplied by `astro-sage`; inspect that package before adding or changing routes.

## Prerequisites and Installation

The repository root declares:

- Node.js **22.12.0 or newer**
- pnpm **12.23.0**
- A pnpm workspace, with `astro-sage` linked through `workspace:*`

Install dependencies from the **repository root**:

```bash
pnpm install
```

## Common Commands

### From the repository root

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Run the `yearluk` development server. |
| `pnpm build` | Type-check and build `yearluk`, then generate its Pagefind index. |
| `pnpm preview` | Preview the built `yearluk` site. |
| `pnpm check` | Run `astro check` for `yearluk`. |
| `pnpm test` | Run the `astro-sage` package tests, then both `yearluk` Playwright suites. |
| `pnpm lint` | Run Oxlint across the repository. |
| `pnpm deploy:demo` | Build and deploy `yearluk` with Wrangler. Do not run deployment without an explicit request. |

The root `format` and `format:check` scripts currently target `packages/**/*` and `apps/demo/**/*.ts`; they do **not** cover this app's files. Do not assume those scripts formatted or checked changes in `apps/yearluk`.

### From `apps/yearluk`

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start Astro's development server. |
| `pnpm sync` | Regenerate Astro's generated types. |
| `pnpm build` | Run `astro check`, create the static build, and run `pagefind --site dist`. |
| `pnpm preview` | Serve the existing `dist/` build. |
| `pnpm test` | Run production-preview tests followed by development-server tests. |

### Development-server lifecycle

When working through Qwen Code, use background mode as required by the repository instructions:

```bash
pnpm astro dev --background
pnpm astro dev status
pnpm astro dev logs
pnpm astro dev stop
```

Playwright intentionally starts its own foreground dev server with `--ignore-lock`; do not substitute a server from another checkout or reuse an unrelated dev server for those tests.

## Content Model and Authoring

The active collections are exported by `src/content.config.ts`. This app uses `defineSageCollections` from **`src/lib/yearluk-content.ts`**, rather than directly using the shared package's collection factory. Add app-specific frontmatter fields to that local schema; change the shared `astro-sage` package only when the behavior is intended to be shared.

### Loaders

Both collections load `**/*.{md,mdx}` while excluding underscore-prefixed files and directories:

- `!**/_*`
- `!**/_*/**`

Consequently, files such as `_template/index.md`, `_hidden-file.md`, and nested `_wip/` content are fixtures or excluded content, not ordinary published entries.

### Post frontmatter

Required fields:

- `title`
- `pubDatetime`

Important optional fields and defaults:

- `author`: defaults to `sage.config.ts`'s `site.author` through `src/content.config.ts`.
- `modDatetime`: optional and nullable modification date.
- `draft`: marks draft content; development previews drafts.
- `featured`: marks featured posts.
- `origin`: one of `posterous`, `blogger`, `wordpress`, `hugo`, `astro`, or `scratch`.
- `canonicalURL`: optional canonical source URL.
- `tags`: defaults to `["others"]`.
- `series`: groups posts into a date-ordered series.
- `ogImage`: optional string or record value.
- `image`: optional strict inline-image object with non-empty `src` and trimmed, non-empty `alt` strings.
- `description`, `timezone`, `forLLMs`: optional metadata.
- `hideEditPost`: optional per-post edit-link override.
- `toc`, `math`, `cite`, `comments`: default to `true` and control their respective post features.

Pages have a smaller schema: required `title`, plus optional `description`, `ogImage`, and `canonicalURL`.

When importing post assets, preserve the existing colocated-content pattern and verify image/schema behavior with `astro check` and a production build.

## Styling and Theme Changes

- Prefer app-local changes in `src/styles/local/`, `src/components/`, and `src/overrides/` for yearl.uk-specific presentation.
- Keep shared theme behavior in `packages/astro-sage`; remember that edits there can affect other workspace consumers and require broader testing.
- `astro.config.ts` is the composition point for the Sage integration, local styles integration, and Vite override plugin.
- The TypeScript path alias `@sage/*` resolves to `../../packages/astro-sage/src/*`.
- Follow the existing strict TypeScript, Astro component, and ES-module conventions. Match nearby formatting rather than applying unrelated cleanup.

## Testing and Verification

For a complete app verification, build before running tests because the production suite serves `dist/`:

```bash
pnpm build && pnpm test
```

Run an individual suite from `apps/yearluk` with:

```bash
pnpm exec playwright test
pnpm exec playwright test -c playwright.dev.config.ts
```

Run a focused test by appending its path, for example:

```bash
pnpm exec playwright test tests/drafts.spec.ts
pnpm exec playwright test -c playwright.dev.config.ts tests-dev/drafts.spec.ts
```

### Test topology

- `playwright.config.ts` uses `tests/`, starts `astro preview` on port **4329**, and runs desktop and mobile Chrome projects in parallel.
- `playwright.dev.config.ts` uses `tests-dev/`, starts `astro dev` on port **4341**, and runs a desktop project with a longer timeout for initial compilation.
- Locally, both configurations request the system Chrome channel. In CI, the channel is left unset.
- Existing coverage includes draft behavior, underscore-prefixed content handling, and showcase/rendering behavior.

For code changes, run at least the relevant focused tests and `astro check`; run the full build and both Playwright suites for routing, content-schema, styling, integration, or shared-package changes. Report any checks that could not be run rather than implying they passed.

## Astro References

Consult the current official guides before related work:

- Routing, pages, dynamic routes, and middleware: https://docs.astro.build/en/guides/routing/
- Astro components: https://docs.astro.build/en/basics/astro-components/
- Framework components: https://docs.astro.build/en/guides/framework-components/
- Content collections: https://docs.astro.build/en/guides/content-collections/
- Styling and Tailwind: https://docs.astro.build/en/guides/styling/
- Internationalization: https://docs.astro.build/en/guides/internationalization/
