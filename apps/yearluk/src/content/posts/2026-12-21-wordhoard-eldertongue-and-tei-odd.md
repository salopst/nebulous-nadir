---
title: "Two Finds in One Day: Eldertongue MCP and a Static-Build TEI ODD for Wordhoard"
author: salopst
pubDatetime: 2026-12-21T15:08:00Z
modDatetime: 2026-12-21T15:08:00Z
origin: astro
description: "Wiring Eldertongue's Old English MCP server and Code4Lib Issue 62's define → generate → render TEI ODD pattern straight into wordhoard.yearl.uk."
tags: ["wordhoard", "TEI", "Old English", "MCP", "Python", "Shropshire"]
---

# Two Finds in One Day: Eldertongue MCP and a Static-Build TEI ODD for Wordhoard

It is a rare afternoon when two completely separate links land in your lap and both fit the exact thing you happen to be tinkering with. Today was one of those afternoons for [Wordhoard](https://wordhoard.yearl.uk) — the little Old English and Shropshire dialect reading view now living inside the `yearl.uk` monorepo alongside [Koinē](https://koine.yearl.uk).

## 1. Eldertongue: 14,000 Old English headwords over MCP

First up was [Eldertongue’s MCP server](https://eldertongue.com/mcp-server): a free, read-only, zero-auth Streamable HTTP endpoint (`https://eldertongue.com/mcp`) exposing roughly 14,000 Wiktionary-derived Old English headwords, full declension and conjugation paradigms, inflected-form identification, reverse Modern English → Old English lookup, and a *Bēowulf* verse index.

Adding it to `~/.gemini/config/mcp_config.json` took three lines of JSON:

```json
{
  "mcpServers": {
    "eldertongue": {
      "url": "https://eldertongue.com/mcp"
    }
  }
}
```

That gives any future editing session a live Old English reference when tracing Georgina Jackson’s 1879 *Shropshire Word-Book* entries (*clem*, *nesh*, *leasow*, *afeard*) back to their Anglo-Saxon roots — without relying on an LLM’s memory of weak class II verb endings.

Better still, there was no reason to keep Eldertongue purely behind the curtain:
- Every Old English entry on [wordhoard.yearl.uk](https://wordhoard.yearl.uk) (`wordhord`, `steorfan`, `hnesce`, `lǣsu`, `swīn`, `hūswīf`, `īegland`, `bānhūs`, `hƿælƿeg`, `wīfmann`, `þe`) now carries a quiet **`Eldertongue ↗`** link right beside its margin note, jumping straight to the full paradigm on `eldertongue.com`.
- If a reader searches Wordhoard’s own 32-entry TEI shelf and gets zero hits, the empty state offers a one-click jump to search all 14,000 headwords on Eldertongue instead.

## 2. Code4Lib Issue 62: TEI ODD as static-build configuration

Then, not an hour later, came [Issue 62 of *The Code4Lib Journal*](https://journal.code4lib.org/articles/18712) (published yesterday by the Data Science Lab at the University of Bern): *“The TEI ODD as Static-Build Configuration: Compiling the Processing Model into Edition Rendering.”*

Anyone who has ever maintained a TEI digital edition recognises the drift problem immediately. You end up juggling three artefacts by hand:
1. **The schema** (what elements and attributes are legal).
2. **The rendering pipeline** (what actually turns `<orth>`, `<usg type="geo">`, `<note type="editorial">`, and `@cert` into HTML).
3. **The encoding guide** (a prose document explaining the rules to future-you).

Six months in, you add an attribute to the XML, forget to update the guide, and silently break the renderer.

The Code4Lib paper’s pattern — **`define → generate → render`** — is disarmingly clean: put the schema, the editorial descriptions, and the TEI Processing Model (`<model>`) declarations into **one TEI ODD file** (*One Document Does it All*), and compile that ODD at build time into static artefacts with no application server.

Since Wordhoard is already a dependency-free Python 3 static build deployed to Cloudflare Workers Assets, prototyping it took about fifteen minutes:

- **Define (`data/tei/wordhoard.odd.xml`):** Declares all 19 dictionary elements Wordhoard uses, their required attributes and closed value lists (`@cert`, `form/@type`, `usg/@type`, `pron/@notation`), editorial notes, and `<model>` rendering targets.
- **Generate (`tools/compile_odd.py`):** Pure Python stdlib compiler that turns `wordhoard.odd.xml` into three build artefacts:
  - [`odd-schema.json`](https://wordhoard.yearl.uk/odd-schema.json) — consumed directly by `tools/validate_tei.py` to check every element and attribute across all 32 entries.
  - [`odd-pm.json`](https://wordhoard.yearl.uk/odd-pm.json) — the compiled Processing Model rules.
  - [**Encoding Guide**](https://wordhoard.yearl.uk/encoding-guide.html) — an auto-generated, `paperSage`-styled specification page linked straight from Wordhoard’s masthead.

No Java servlet container, no eXist-db, no three-way documentation drift — just one XML file, a hundred-odd lines of Python, and static files at the edge. Not a bad afternoon’s haul.
