---
title: "Code4Lib 62: TEI ODD as Static-Build Configuration"
author: salopst
pubDatetime: 2026-12-21T15:15:00Z
modDatetime: 2026-12-21T20:10:00Z
series: "Finds"
origin: astro
description: "University of Bern's define → generate → render pattern for compiling a TEI ODD into static-build artefacts, prototyped in Python on wordhoard.yearl.uk."
tags: ["finds", "wordhoard", "TEI", "ODD", "Python"]
---

**Link:** [journal.code4lib.org/articles/18712](https://journal.code4lib.org/articles/18712) — *“The TEI ODD as Static-Build Configuration: Compiling the Processing Model into Edition Rendering”* (Data Science Lab, University of Bern, Issue 62).

Anyone who has maintained a TEI digital edition recognises the three-way drift problem immediately. You end up juggling three artefacts by hand:

1. **The schema** (what elements and attributes are legal).
2. **The rendering pipeline** (what actually turns `<orth>`, `<usg type="geo">`, `<note type="editorial">`, and `@cert` into HTML).
3. **The encoding guide** (a prose document explaining the rules to future-you).

Six months in, you add an attribute to the XML, forget to update the guide, and silently break the renderer.

The Bern paper's pattern — **`define → generate → render`** — is disarmingly clean: put the schema, the editorial descriptions, and the TEI Processing Model (`<model>`) declarations into **one TEI ODD file** (*One Document Does it All*), and compile that ODD at build time into static artefacts with no application server.

Since [Wordhoard](https://wordhoard.yearl.uk) is already a dependency-free Python 3 static build deployed to Cloudflare Workers Assets, prototyping it took about fifteen minutes:

- **Define (`data/tei/wordhoard.odd.xml`):** Declares all 19 dictionary elements Wordhoard uses, their required attributes and closed value lists (`@cert`, `form/@type`, `usg/@type`, `pron/@notation`), editorial notes, and `<model>` rendering targets.
- **Generate (`tools/compile_odd.py`):** Pure Python stdlib compiler that turns `wordhoard.odd.xml` into three build artefacts:
  - [`odd-schema.json`](https://wordhoard.yearl.uk/odd-schema.json) — consumed directly by `tools/validate_tei.py` across all 32 entries.
  - [`odd-pm.json`](https://wordhoard.yearl.uk/odd-pm.json) — the compiled Processing Model rules.
  - [**Encoding Guide**](https://wordhoard.yearl.uk/encoding-guide.html) — an auto-generated, `paperSage`-styled specification page linked straight from Wordhoard's masthead.

No Java servlet container, no eXist-db, no three-way drift — just one XML file, a hundred-odd lines of Python, and static files at the edge.
