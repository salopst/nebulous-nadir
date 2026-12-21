---
title: "Eldertongue: 14,000 Old English Headwords Over MCP"
author: salopst
pubDatetime: 2026-12-21T15:08:00Z
modDatetime: 2026-12-21T20:10:00Z
series: "Finds"
origin: astro
description: "A free, zero-auth Streamable HTTP MCP server exposing 14,000 Old English headwords, paradigms, and a Beowulf index — wired straight into wordhoard.yearl.uk."
tags: ["finds", "wordhoard", "Old English", "MCP", "Shropshire"]
---

**Link:** [eldertongue.com/mcp-server](https://eldertongue.com/mcp-server)

A free, read-only, zero-auth Streamable HTTP MCP endpoint (`https://eldertongue.com/mcp`) exposing roughly 14,000 Wiktionary-derived Old English headwords, full declension and conjugation paradigms, inflected-form identification, reverse Modern English → Old English lookup, and a *Bēowulf* verse index.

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

That gives any editing session a live Old English reference when tracing Georgina Jackson's 1879 *Shropshire Word-Book* entries (*clem*, *nesh*, *leasow*, *afeard*) back to their Anglo-Saxon roots — without trusting an LLM's memory of weak class II verb endings.

There was no reason to keep it purely behind the curtain, either:
- Every Old English entry on [wordhoard.yearl.uk](https://wordhoard.yearl.uk) (`wordhord`, `steorfan`, `hnesce`, `lǣsu`, `swīn`, `hūswīf`, `īegland`, `bānhūs`, `hƿælƿeg`, `wīfmann`, `þe`) now carries a quiet **`Eldertongue ↗`** link right beside its margin note, jumping straight to the full paradigm on `eldertongue.com`.
- If a reader searches Wordhoard's own 32-entry TEI shelf and gets zero hits, the empty state offers a one-click jump to search all 14,000 headwords on Eldertongue instead.
