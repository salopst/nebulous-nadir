---
title: "OpenLXX: The Whole Septuagint in One CC0 SQLite File (and Over MCP)"
author: salopst
pubDatetime: 2026-12-23T12:25:00Z
modDatetime: 2026-12-23T12:25:00Z
series: "Finds"
origin: astro
description: "A CC0 transcription of H. B. Swete's 55-book Septuagint with word-by-word morphology, SQLite and USJ downloads, and a zero-auth MCP server — tested against YHGL on Genesis 1 and Isaiah 7:14."
tags: ["finds", "koine", "LXX", "Septuagint", "YHGL", "polyptychon", "MCP", "SQLite"]
---

**Link:** [openlxx.org](https://openlxx.org/) ([Data & API](https://openlxx.org/data/) · [MCP](https://openlxx.org/mcp/) · [GitHub](https://github.com/openlxx/openlxx.org))

After spending the morning watching a neural Greek parser send the Lord's Prayer [unto the beaches](/for-thine-is-the-power-and-the-glory-unto-the-beaches/), stumbling across **OpenLXX** feels like an early Christmas present. Or at least a very decent Boxing Day one.

The short version is **all 55 books of H. B. Swete's Greek Septuagint**, deuterocanonicals, Old Greek Daniel, and Psalm 151 included. That's 590,164 Greek words transcribed page-by-page from public-domain scans, every word tagged with its lemma, Strong's number, and Robinson-style parsing code, and the whole lot dedicated to the public domain under **CC0**. No paywall or licence gymnastics, and you don't have to squint at 19th-century OCR wondering whether that's a rough breathing or a smudge from 1894.

Even better, the engineering is gloriously plain:

- **One SQLite database** (`gsb.sqlite.gz`, 82.4 MB compressed) drives the entire site.
- **Tidy USFM, USX, and USJ zips** (`gsb-usj-greek.zip` is a trim 4.9 MB for 54 books) carry the tagged Greek plus explicit LXX-to-English verse mapping (`\vp`, `\ca`, `\va`), so nobody has to wrestle Psalm 22 versus Psalm 23 by hand.
- **52,790 words of Koine audio**, a literal English layer, a readable English layer, and every uncertain transcription reading recorded right beside the text.
- **A zero-auth Streamable HTTP MCP server** at `https://openlxx.org/mcp/` — sitting happily alongside [Eldertongue](/eldertongue-old-english-mcp/) so our editing sessions can check Septuagint quotations on the spot without trusting an LLM's memory of Swete.

I pulled `gsb-usj-greek.zip` into our local cache and kicked the tyres straight against our 8,103 YHGL headwords, with zero override rules:

- **Genesis 1:1–5:** **78 out of 79** direct YHGL hits (98.7%). The lone miss is `ἀκατασκεύαστος`, the famous LXX rendering of *tohu wa-bohu* ("unformed, unfurnished"), which never turns up in the NT so YHGL has an honest excuse. Bonus points: `Γενηθήτω` lemmatises to Koine `γίνομαι`, not posh Attic `γίγνομαι`.
- **Isaiah 7:14** (seasonal obligation, obviously): **22 out of 22** (100%). `παρθένος`, `λήμψεται → λαμβάνω`, `Ἐμμανουήλ`, and `τέξεται → τίκτω`. Not a `τέσσω` in sight.

There are tiny quirks to note for an importer, such as `ἰδοὺ` lemmatised under `ὁράω` with `x-morph="INJ"` and `ΕΝ ΑΡΧΗ` keeping Swete's opening capitals, which is the sort of honest editorial detail an archivist actually likes seeing.

For [Polyptychon](https://polyptychon.org/), this is practically plug-and-play. We get live LXX lookups over MCP whenever Mark, Matthew, or the Apostolic Fathers start quoting Isaiah or the Psalms, plus a clean CC0 path whenever we're ready to open a Septuagint panel of our own. Right on!
