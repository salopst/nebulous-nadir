---
title: "🚩 It's Alive! Reanimating an old Hugo blog"
author: salopst
pubDatetime: 2026-11-23T00:00:00Z
modDatetime: 
status: draft
origin: astro
description: "Resurrecting an old Hugo blog with Astro, cleaning up the content, and arranging a deployment that ought not require a small team of monks."
tags: [Astro, astro-sage, cloudflare-pages, deployment, GitHub Pages, Netlify, Vercel, blog, webdev]
---

# It's Alive! Reanimating an old Hugo blog

The old Hugo blog is being brought back to life, this time with Astro. Hugo served its purpose admirably, but the opportunity to tidy up the content, reconsider the presentation and move to a more convenient deployment setup was too tempting to ignore.

The aim is not to construct an elaborate publishing empire. It is to have a blog that builds reliably, deploys without ceremony, and allows me to get on with writing things.

## The short version (ELI5)

1. **Clean up the content.** Standardise the YAML metadata, check image paths and alt text, and repair internal links.
2. **Choose the presentation.** Start with [astro-sage](https://github.com/chintak/astro-sage), then decide how much customisation is actually necessary.
3. **Keep deployment simple.** One workflow file: `.github/workflows/astro.yml`. No collection of competing workflows breeding in the dark.
4. **Centralise the site configuration.** `astro.config.mjs` holds the URL configuration behind a single environment switch.
5. **Choose one primary host.** Cloudflare Pages is the intended home; Netlify is the fallback.
6. **Keep GitHub Pages as a mirror.** Useful to have, but not the primary destination.
7. **Validate the content.** Astro content collections and a Zod schema check every post's YAML before it gets anywhere near production.

In other words: one source of truth, one build workflow, and a deployment arrangement that is not a regional banking network.

## 1. The Astro starting point

The new site is built with [Astro](https://astro.build/), using [astro-sage](https://github.com/chintak/astro-sage) as its starting point.

The starter provides a useful structure and a sensible set of conventions without requiring me to reinvent every component. The intention is to retain what is useful, discard what isn't, and avoid customising things merely because customisation is available.

The design decision is still open: how much of astro-sage should remain, and how much should be replaced with something more personal? That can be settled once the content has been migrated and the site is taking shape.

There are two broad possibilities, and only one of them is sensible on a Saturday afternoon:

- Keep astro-sage relatively close to its original form, making only the changes needed to accommodate the existing content.
- Treat it as scaffolding, retaining the useful bits while developing a more individual presentation.

Neither is urgent. The important thing is to establish a clean, working site first. Perfection can be postponed until it becomes inconvenient — which, historically, is about four days.

## 2. Metadata changes and content cleanup

The migration is a good opportunity to stop treating post metadata as an assortment of historical curiosities.

The old Hugo content needs more than a change of file format. The metadata needs to be standardised so that Astro can understand it consistently, and so that I stop discovering that a post from 2019 describes itself in a field called `subtitle` while one from 2021 uses `summary` and a third uses nothing at all, because it was written in a mood.

The new frontmatter uses a common YAML structure. A typical post will look something like this:

```yaml
---
title: "Attention is all you need, annotated"
pubDatetime: 2026-10-15T09:00:00Z
modDatetime: 2026-10-15T09:00:00Z
description: "I'd like to interject here for a moment..."
image:
  src: "../images/2022-03-24-fedora-36-beta.png"
  alt: "Fedora 36 Beta running GNOME 42"
tags: ["language", "blogging", "Saint Jerome"]
series: "Notes"     # optional
featured: true      # optional
toc: true           # default true
math: true          # default true; set false to skip KaTeX CSS
comments: true      # default true (when comments are configured)
cite: true          # default true: show the "Cite this post" block
---
```

The precise schema will be enforced by the Astro content collection, but this gives a useful picture of the intended format.

**What's changing?**

- **Dates.** `pubDatetime` records the original publication date; `modDatetime` records the last substantive modification. Both should use an unambiguous date-time format, ideally with the `Z` on the end so nobody has to guess whose afternoon we meant.
- **Descriptions.** Each post should have a concise description suitable for summaries and metadata. This is not necessarily the same thing as the opening paragraph, which is generally doing a different job and would resent being conscripted.
- **Images.** Images use a structured object with a source path and alternative text. In this collection, `image.src` is relative to the post file, so a shared asset under `src/content/images/` is written as `../images/name.jpg`. The Zod `image()` helper verifies that the file exists; the cover appears in the post and as a clickable thumbnail in post lists. Inline Markdown images use the same relative path pattern. This keeps the image and its description explicit rather than leaving alt text to be reconstructed later from memory and vibes.
- **Tags.** Tags should be reviewed for consistency. There is little value in having three different tags for essentially the same subject.
- **Series.** The optional `series` field groups related posts.
- **Presentation flags.** Optional fields such as `featured`, `toc`, `math`, `comments` and `cite` control particular features without requiring special-case metadata.

### The cleanup itself

The migration is a good opportunity to deal with the accumulated detritus:

- Check image paths and make sure referenced files actually exist.
- Add meaningful alternative text where it is missing.
- Standardise tags and remove accidental duplicates.
- Check publication and modification dates.
- Add or improve descriptions.
- Review series assignments.
- Check internal links, particularly links to other posts that may have moved.
- Remove Hugo-specific shortcodes or replace them with suitable Astro components or Markdown.

The objective is to preserve the original writing while making the content consistent enough for the new system to handle. This is a migration, not an invitation to rewrite the entire archive — although a couple of posts will get a light edit on the grounds that nobody was going to defend them.

## 3. Content collections and validation

Astro content collections provide a way to define the expected structure of the posts.

The collection schema will use Zod to validate frontmatter. In practical terms, this means that every post is checked against the same set of rules when the site is built.

If a required field is missing, a date is malformed, or a field has the wrong type, the build should complain rather than quietly producing an incomplete page.

This is particularly useful during migration. A large collection of Markdown files is quite capable of accumulating small inconsistencies over the years. A schema gives those inconsistencies somewhere to go other than production.

The schema will need to reflect the metadata actually used by the site, including optional fields and sensible defaults. For example, `toc`, `math`, `comments` and `cite` can default to enabled, while individual posts can opt out where appropriate.

The important point is that the frontmatter is no longer an informal collection of suggestions. It has a contract. Several hundred files will now be held to it, which is roughly what one hopes for.

## 4. Deployment: Cloudflare Pages first

The primary deployment target will be Cloudflare Pages.

Cloudflare already handles the domain's DNS, so using Pages keeps the hosting arrangement reasonably consolidated. It also avoids adding another provider to the list of organisations that can send me an email about a configuration change.

The intended arrangement is:

| Service | Purpose |
| --- | --- |
| Cloudflare Pages | Primary production host |
| Netlify | Fallback deployment target |
| GitHub Pages | Mirror |

GitHub Pages is not the primary destination. It is a mirror, useful to have but not the canonical home of the site.

Netlify exists in this arrangement for the specific case where Cloudflare Pages is having one of its afternoons. It is a spare tyre, not a second engine, and it will be treated accordingly. Vercel is mentioned in the tags and could be used on the same basis, but two fallbacks is already one more than the situation requires.

## 5. Site configuration: one switch

The site URL and base path live in `astro.config.mjs`, behind a single environment variable:

```js
const SITE_URL = import.meta.env.SITE_URL ?? "http://localhost:4321";
const BASE = import.meta.env.BASE_PATH ?? "/";
```

That is the whole of the cleverness. Production sets `SITE_URL` to the real domain; the GitHub Pages mirror sets `BASE_PATH` to the repository subpath, because project pages live in a folder and pretend otherwise at their peril. Everything downstream — canonical tags, the sitemap, feed URLs, Open Graph images — reads from those two values rather than hard-coding a domain that would then need finding and replacing in thirty-six places.

The mirror also gets a `robots.txt` and a `<meta name="robots" content="noindex">`, so that the internet at large indexes the real site and not the spare.

## 6. GitHub Pages as a mirror

The mirror is built from the same source, with the same schema, on every push to `main`. It is a copy for the sake of having a copy: something to point at, something that proves the site still builds when the primary host is unavailable or when the domain is in the middle of being moved.

It is not canonical. Canonical URLs point at the Cloudflare deployment. If the two ever disagree, the mirror is wrong by definition, and is expected to behave accordingly.

## 7. One workflow, not seventeen

There is a single workflow file: `.github/workflows/astro.yml`. It installs, type-checks, runs the schema validation, builds, and deploys — to Pages on push to `main`, and to the mirror from a separate job gated on the same build succeeding.

The workflow uses the official Astro action, a pinned Node version, and a frozen lockfile, because a build that depends on whatever npm felt like fetching this morning is not a build, it is a raffle. No workflow may call another workflow. No workflow may be named after a mood. If a new requirement appears, it becomes a step in the existing file, not a fourth YAML document with a name like `deploy-v2-final-real.yml`.

## 8. What could still go wrong

The honest list:

- Some images referenced by old posts are gone. Those posts get either a replacement or an honest note.
- A few shortcodes have no direct Astro equivalent and will be rewritten by hand.
- The `math` flag means KaTeX CSS is only loaded where it is needed, which is fine until a post that needs it forgets to say so. The schema default is `true` for exactly this reason.
- Cloudflare Pages and Netlify disagree, mildly, about headers and redirects. The `_headers` and `_redirects` files are kept small and boring on purpose.
- Someone will link to the mirror. The canonical tags will cope.

## The plan, and what isn't in it

Content first, then the site, then the deployment. In that order, because every other order involves deploying a site to hold content that does not exist yet.

Not in the plan: a CMS, a comments migration, a newsletter, analytics with a dashboard, or anything with the word "platform" in it. Saint Jerome, patron of translators, is invoked once and then left alone.

The blog will build, deploy, and get out of the way. That is the entire ambition, and it is a good deal more than the last arrangement managed.
