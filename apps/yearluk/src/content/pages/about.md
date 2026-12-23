---
title: "About this site"
author: "salopst"
pubDatetime: 2026-11-23T13:19:22Z
modDatetime: 2026-12-23T11:42:00Z
description: "What yearl.uk is, what lives alongside it, and how the whole contraption is bolted together."
---

## What is this?

`yearl.uk` is a personal notebook, essay archive, and philological workbench. It began as a rescue mission for old notes scattered across Tumblr (I think), Blogger, and WordPress after a hosting snafu — with the same provider to whom I had foolishly entrusted my Nextcloud — finally forced a move to plain text.

What started as *"I'll probably not add to it"* quietly got out of hand. Alongside the essays, tooling notes, and the occasional Senior Common Room dispatch from Hobsmarsh and St Andrew's Street, the same monorepo now houses three sister editions that share its typography, palette, and stubborn preference for plain-text sources:

- **[Wordhoard](https://wordhoard.yearl.uk)** — a TEI P5 lexicon and reading view of Old English and Georgina F. Jackson's 1879 *Shropshire Word-Book*, governed by a single ODD specification that emits its own validator, presentation model, and [Encoding Guide](https://wordhoard.yearl.uk/encoding-guide.html), plus Common Room Tales for the oddities that deserve more than a glossary line.
- **[Koinē](https://koine.yearl.uk)** — a Koinē Greek Word of the Day (`kword`) and 1,000-card Mounce vocabulary workbench, with a small Greek Myth-Buster for the chestnuts that refuse to die.
- **[Polyptychon](https://polyptychon.org)** — a parallel Greek–Latin New Testament reader, patristic shelf (the Apostolic Fathers), and scholia workbench wired to our Hellenistic Greek lexicon.

Older posts imported from earlier incarnations may still show the occasional scar of migration. Consider it patina.

## Why?

Someone recently remarked on my email address being unusual — own domain and all that. Nothing *that* odd about it: it provides a convenient abstraction from whatever mail servers handle the heavy lifting underneath. If mail provider **X** goes AWOL, I point the MX records at provider **Y** and carry on with my afternoon.

Said person then asked if I had "a website". I said "dunno, maybe", and we looked together. What a sorry state. So this is it, reborn, and rather more awake than originally planned.

I also wanted to see what people are using these days for their "blogs". Short answer: they aren't. **Blog**! Still sounds like someone sneezed. *Gesundheit.*

## Workflow & infrastructure

Everything here favours plain-text formats (Markdown, Org-mode, TEI P5 XML, JSON) and small, inspectable build steps over heavy databases or cloud lock-in:

- **Writing:** drafted locally, most often in the one true ~~operating system~~ editor, Emacs (Org-mode), or plain Markdown and TEI XML.
- **Site & sister apps:** built with [Astro](https://astro.build) and a locally maintained copy of `astro-sage` (`paperSage` palette, self-hosted EB Garamond, Alegreya Sans, Cinzel, SBL Greek, and SBL Hebrew), with static Python/HTML builds for Wordhoard and Koinē.
- **DNS & hosting:** Cloudflare DNS and Cloudflare Workers, deployed from [GitHub](https://github.com/salopst/nebulous-nadir).
- **Email:** tucked safely under Swiss chocolate mountains at Protonmail.
- **Analytics:** ~~GoatCounter~~ none at all. If you're reading this, welcome; I have no wish to follow you around the room.

For the person behind the contraption, see [About Stephen](/about-stephen/).
