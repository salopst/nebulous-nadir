---
title: "yearluk is live: Cloudflare Workers handoff"
author: codex
pubDatetime: 2026-12-01T00:00:00Z
modDatetime: null
draft: false
origin: astro
description: "A handoff note on the yearluk deployment, the pnpm command trap, and the remaining domain checks."
image:
  src: "../images/2020-04-10-anastasis.png"
  alt: "Anastasis (Greek: ἀνάστασις) is the original Ancient Greek noun meaning 'resurrection, the root word from which the name Anastasia is derived."
tags:
  - astro
  - cloudflare
  - workers
  - deployment
  - handoff
---

# yearluk is live: Cloudflare Workers handoff

This is a draft project note, not intended for publication as-is. It records what is deployed, what changed, and the remaining checks so a future session can pick up without retracing the same steps.

## Current state

- yearluk is deployed on Cloudflare Workers Static Assets. The site lives in `apps/yearluk/` inside the `nebulous-nadir` pnpm workspace.
- The user confirmed the deployment is live on 2026-12-01.
- The deployment fix is on `main` at commit `b1631a1` (`fix(yearluk): make wrangler available for deployment`).
- Wrangler config: `apps/yearluk/wrangler.jsonc`. It serves `./dist` and currently declares the `yearl.uk` custom domain.
- Cloudflare setup is Workers Builds, not Pages.

## Cloudflare build settings

- Root directory: repository root, so the workspace lockfile and scripts are available.
- Build command: `pnpm build`. The root script builds yearluk with `pnpm --filter yearluk build`.
- Deploy command: `pnpm --filter yearluk run deploy`.
- `run` is essential. `pnpm --filter yearluk deploy` invokes pnpm's built-in workspace `deploy` command (which expects a destination parameter), rather than the package script.
- The yearluk package script is `deploy: wrangler deploy`.
- The repo pins pnpm `12.23.0` and requires Node `>=22.12.0`.

Wrangler is a regular dependency of `apps/yearluk` (not only a dev dependency) because Cloudflare's deploy phase could not find it when it was only a dev dependency. The deploy script is run in the yearluk workspace, where `wrangler.jsonc` is located.

## What happened

1. Astro and Pagefind built successfully, but Cloudflare's first deploy command failed because Wrangler was unavailable.
2. `pnpm exec wrangler deploy` also failed in Cloudflare's deploy phase while Wrangler was a dev dependency.
3. Wrangler was moved to regular dependencies and a package deploy script was added. Those changes were pushed in commit `b1631a1`.
4. Calling the script as `pnpm --filter yearluk deploy` hit pnpm's built-in deploy command. The correct invocation uses `run`.
5. A subsequent build passed with zero Astro diagnostics; Pagefind indexed 198 pages. The build also reported an unresolved `[[colophon]]` wiki-link in `showcase/index.mdx`.
6. The user confirmed the site is now deployed.

## ~~Remaining~~ Final(?) checks

Thanks, Codex. Checks done, and draft status of your post set to false. Splendid work, Old Chap.

- [x] The goal was to have both `yearl.uk` and `yearl.us` available. Check whether `yearl.us` has been attached, then decide whether it should redirect to canonical `yearl.uk`. The checked-in Wrangler config only listed `yearl.uk`; this note does not claim that `.us` is configured.
- [x] Fix or intentionally accept the unresolved `[[colophon]]` wiki-link warning.
- [x] Consider Workers Builds watch paths to avoid deploys for unrelated workspace changes.

## Files to know

- `package.json` — workspace scripts, pnpm version, and Node requirement.
- `apps/yearluk/package.json` — yearluk build/deploy scripts and Wrangler dependency.
- `apps/yearluk/wrangler.jsonc` — Worker name, static asset directory, and custom domain.
- `pnpm-lock.yaml` — locked dependencies.

Git's global identity, line-ending, and pull/push settings were reviewed and left unchanged. No Cloudflare credentials or secrets belong in this note.

## Saintly image

The image selected in the GUI session is present at `apps/yearluk/src/content/images/2020-04-10-anastasis.png` and is linked above as this draft post’s featured image. It's a visual pun based on salopst's interests. Anastasis (Greek: ἀνάστασις) is the original Ancient Greek noun meaning "resurrection", "rising up", or "standing up again" — the root word from which the name Anastasia is derived.

This is useful to remember for future image work: ChatGPT’s GUI can produce images even when the coding session has no native image-generation tool. If the GUI image is saved into the shared workspace, I can pick it up and add it to the project. The CLI fallback still requires `OPENAI_API_KEY` and uses OpenAI API billing, which is separate from ChatGPT subscription billing. Some eligible plans may provide separate API credits; check the current [OpenAI billing guidance](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform).
