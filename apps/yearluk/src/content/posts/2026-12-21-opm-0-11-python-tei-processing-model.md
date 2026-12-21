---
title: "OPM 0.11: Pure-Python TEI Processing Model Without eXist-db"
author: salopst
pubDatetime: 2026-12-21T20:10:00Z
modDatetime: 2026-12-21T20:10:00Z
series: "Finds"
origin: astro
description: "e-editiones' Open Processing Model 0.11 compiles TEI ODD directly to static HTML, chunked sites, EPUB, and Typst PDFs in pure Python — tested on Blackadder II: Bells."
tags: ["finds", "TEI", "ODD", "OPM", "Typst", "Python", "Blackadder"]
---

**Link:** [e-editiones.org/posts/opm-release-0.11](https://www.e-editiones.org/posts/opm-release-0.11/) ([docs](https://opm.e-editiones.org/) · [PyPI](https://pypi.org/project/open-processing-model/))

Historically, if you wanted the TEI Processing Model (via TEI Publisher), you were signing up for Java, eXist-db, and XQuery. **OPM** (*Open Processing Model*, by Wolfgang Meier and the Swiss non-profit *e-editiones*) is a **pure-Python** implementation of the exact same standard — and version `0.11` adds the missing static-site building blocks: multi-run chunking, `jinks-templates`, reusable profiles (including built-in `pagefind` search and entity registers), `opm odd coverage`, and **Typst PDF** output straight from the same ODD.

To kick the tyres, we ran a five-minute pilot on our House-Style v2.4 `.fountain` transcript of ***Blackadder II*, S02E01 (*Bells*)**:

1. A small deterministic Python converter turned `s02e01-bells.fountain` + `s02e01-bells.history.md` into TEI P5 Drama (`<castList>`, `<sp>`, `<speaker>`, `<stage>`, `<lg>`, editorial `<note>`s, and `[[INSULT]]` invective tags).
2. One 48-line `custom.odd` (inheriting `teipublisher.odd`, with `36` elements covered, `0` unhandled, `0` dropped) compiled the episode in seconds into:
   - a 15-scene chunked static website styled like a BBC rehearsal typewriter sheet,
   - an EPUB e-book,
   - a 20-page A4 **BBC 1985 rehearsal-script Typst PDF** with dashed red-pencil invective highlights and marginalia, *and*
   - a 31-page **Karl Barth *Römerbrief*-style theology monograph PDF**, because *¿por qué no los dos?*

Template and profile APIs are still pre-1.0, so I wouldn't cram bespoke interactive apps into its SSG layer — Astro stays for `yearl.uk`, and lightweight JS stays for Wordhoard and Koinē. As a **TEI/OSIS-to-static-edition and Typst compiler**, though, it is a serious bit of kit — and an obvious next stop for making Jerome's patristic library and the Blackadder transcripts legible for humans too.
