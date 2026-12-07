# Deployment plan

## Current shape

The site has no framework or runtime backend. The repository root is needed during the build because canonical Fountain sources live outside `html/`; `scripts/build_site_data.py` turns those sources and the character Markdown files into static pages and a local-search JSON index. The deployable output is `html/`.

## Cloudflare setup to revisit at launch

For a Git-connected static deployment, connect the GitHub repository, use the repository root as the build root, set the build command to `python3 scripts/build_site_data.py`, and set the output directory to `html`. Cloudflare’s build image includes Python, and its Git integration can publish new commits and preview branches. Confirm the current Cloudflare product flow at launch: its current documentation directs new Git-connected projects toward Workers Builds, while existing Pages projects use the Pages build settings.

Keep production deployments attached to the chosen production branch and use preview deployments for review. Before enabling a custom domain, check the generated transcript pages, search index, image sizes, and all local links in the preview deployment. A later step can add a proper Fountain renderer, canonical metadata, analytics, and a custom domain after the transcript content is reviewed.

There are no secrets or environment variables required by the current build. The site search runs entirely in the browser against the generated JSON file.

References: [Cloudflare build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/), [Cloudflare Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/), [Cloudflare build image](https://developers.cloudflare.com/pages/configuration/build-image/).
