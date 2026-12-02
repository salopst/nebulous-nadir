# nebulous-nadir

Astro workspace for [yearl.uk](https://yearl.uk), and the eventual home of
`blackadder.yearl.uk`.

| Path | What it is |
| --- | --- |
| `apps/yearluk` | The live yearl.uk site: content, site config, overrides, tests |
| `packages/astro-sage` | The AstroSage theme, maintained locally; feature docs in [FEATURES.md](FEATURES.md) |

## Commands

Run from the repository root; Node 22.12+ and pnpm are required.

| Command | Purpose |
| --- | --- |
| `pnpm dev` | yearl.uk development server |
| `pnpm build` | Type-check, build to `apps/yearluk/dist`, index with Pagefind |
| `pnpm preview` | Preview the built site |
| `pnpm check` | `astro check` for yearl.uk |
| `pnpm test` | Theme unit tests and both Playwright suites |
| `pnpm deploy:yearluk` | Build and deploy with Wrangler (do not run unasked) |

## Content

Posts live in `apps/yearluk/src/content/posts/`; pages in
`apps/yearluk/src/content/pages/`. Site metadata, comments and feature flags
are in `apps/yearluk/sage.config.ts`.

The theme is a workspace dependency, so local changes ship with the site.
Upstream AstroSage changes are not merged automatically; review them before
pulling them in.

## Deployment

`apps/yearluk/wrangler.jsonc` deploys the static `dist/` as a Cloudflare
Worker with the `yearl.uk` custom domain.
