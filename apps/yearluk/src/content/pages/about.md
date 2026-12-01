---
title: "About this site."
author: "salopst"
pubDatetime: 2026-11-23T13:19:22Z
modDatetime: 2026-11-23T13:21:07Z
description: "How this site works.."
---

## What?

The current incarnation of whatever dross this is is implemented in Astro and astro-sage. A few midifications, but nothing worth pushing upstream

There are many websites like it, but this one is mine. At one point it was hosted on Tumbler (I think), then Blogger, and more recently Wordpress, but a snafu with the hosting provider– to whom I had foolishly entrusted my Nextclouds– led me to think about an alternative. Why, I don’t rightly know since there’s nothing much here anyway.
      
And what is here is mostly odd and old notes of various things that may not all render consistently given their history.

The workflow, such that it is, is stuff is written locally, most likely in the one true
~~operating system editor, Emacs, in orgmode. This is then converted using sorcery to markdown which is rendered by Astro and astro-sage. 

## Why?
Someone recently remarked on my email address being unusual; own domain and all that. Nothing *that* odd about it. It provides a convenient abstraction from whatever mail servers handle the heavy liftingunderneath. If the mail provider **X** goes AWOL, I'll just point the MX records to provider **Y**.
      
Rambling! Anyway, said person asked if I had "a website". I said "dunno, maybe". And we looked together. Oh what a sorry state. So this is it reborn, sort of.

 I'll probably not add to it. It was, after all, just a sort of collection of random notes and things, it has it's origins in the long, long ago.

Still, as embarassing as it may be, I thought it would be fun to see what the kids with skibbidy rizz are using these days for their "blogs". Short answer is, they aint. **Blog**! Sounds like someone just sneezed.
      
🐽 "Gesundheit!"

- DNSe🐍es are hissed by Cloudflare.
- Emails are under Swiss chocolate mountains @ Protonmail.
- Hosted by Cloudflare
- Analytics ~~by Goatcounter~~ don't exist.

---

## This Astro-sage gives one

### Writing POWER!

Which is great if I ever ever get around to writing anything. But the features are impressive:

- Math with KaTeX, code with Expressive Code (titles, diffs, line numbers, a language label and a copy button), and Mermaid or Excalidraw diagrams, all rendered when the site builds.
- Callouts, footnotes, tables, round task lists, and images that break out to `wide` or `full` width.
- Wiki-links between posts (`[[slug]]`, `[[slug#Heading]]`), and series with "Part N of M" navigation.

### Sharing and discovery (even for the terminally shy)

- A share sheet for X, LinkedIn, Bluesky, Reddit, Hacker News and email; selected text can be shared as a link to that passage or as an image card.
- A social preview image drawn for every post, a full-text RSS feed, a sitemap, search, tags with post counts, and a "Cite this post" block with BibTeX.
- Optional comments through [utterances](https://utteranc.es) or [giscus](https://giscus.app), backed by GitHub.



### Write new post

Add a Markdown or MDX file to `src/content/posts/`:

```md title="src/content/posts/hello.md"
---
title: "Hello, world"
description: "A one-line summary for lists, RSS and previews."
pubDatetime: 2026-10-16T09:00:00Z
tags: ["notes"]
---

Inline math like $e^{i\pi} + 1 = 0$,
a [[colophon|link to another post]], and a callout:

> [!TIP]
> Set `draft: true` to keep a post out of the build. `astro dev` still shows it, marked "Draft".
```

The [[showcase|showcase post]] shows the syntax for everything else, and [its source](https://github.com/chintak/astro-sage/blob/main/apps/demo/src/content/posts/showcase/index.mdx) is a good template

## Staying up to date

AstroSage follows semantic versioning and is published to npm as [`astro-sage`](https://www.npmjs.com/package/astro-sage). Each release is listed on [GitHub](https://github.com/chintak/astro-sage/releases), with notes in the [changelog](https://github.com/chintak/astro-sage/blob/main/packages/astro-sage/CHANGELOG.md). To upgrade, run `pnpm update astro-sage`.

