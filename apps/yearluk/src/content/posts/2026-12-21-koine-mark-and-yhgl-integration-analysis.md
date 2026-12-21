---
title: "Koine Mark and YHGL Integration Analysis"
author: salopst
pubDatetime: 2026-12-21T17:44:00Z
modDatetime: 2026-12-21T17:44:00Z
series: "doco"
origin: astro
description: "Evaluating the integration of the Koine Mark TEI reader with YHGL v2 across Mark 1 and a 13-chapter multi-passage corpus, covering token coverage, textual variants, and architecture."
tags: ["koine", "YHGL", "TEI", "OSIS", "Greek", "Latin", "doco"]
---

This document evaluates the integration of the Koine Mark reader project with YHGL. While YHGL constructs dictionary definitions outward toward Biblical texts, Koine Mark starts from textual units and works back toward dictionary definitions, providing an effective complementary alignment.

Koine Mark (`koine-mark-80f3cce/README.md`) tackles the problem from the opposite direction to YHGL. We've been building the dictionary outwards towards the text. Koine Mark starts with the text and works towards the dictionary.

They meet remarkably well in the middle.

I examined the source, regenerated the TEI and HTML in a temporary directory, compared the Greek and Latin against Nabu, and cross-referenced every Greek token against YHGL v2.

## 1. Mark 1 Compatibility & Token Coverage

| Metric (Mark 1) | Result |
| --- | ---: |
| Greek tokens | 701 |
| Latin tokens | 642 |
| Distinct Greek lemmas | 239 |
| Exact YHGL headword matches | 231 |
| Greek tokens with matching YHGL entry | **688 (98.1%)** |
| Tokens matching by surface spelling alone | 119 (17.0%) |
| Tokens with exact verse/form YHGL attestation | 25 |

That last distinction matters enormously. We can already provide dictionary access for virtually the whole chapter. Contextual interpretation still requires work.

The eight unmatched lemmas all have plausible counterparts:

| MorphGNT Lemma | YHGL v2 Candidate |
| --- | --- |
| Ἰωάννης | Ἰωάν(ν)ης |
| ὀσφύς | ὀσφῦς |
| Ναζαρέτ | Ναζαρά |
| Σατανᾶς | σατάν |
| ἐκπλήσσομαι | ἐκπλήσσω |
| θαμβέομαι | θαμβέω |
| ἔννυχα | ἔννυχος |
| ὀργίζομαι | ὀργίζω |

A small, reviewed correspondence file could potentially give us complete chapter coverage without changing a single YHGL headword.

## 2. What Koine Mark Gets Right

The TEI source (`koine-mark-80f3cce/data/tei/mark-01.tei.xml`) already gives us something our existing mockup desperately needs:

- Individually addressable words.
- Original inflected forms and dictionary lemmas.
- Morphological analysis.
- Greek–Latin alignment.
- Explicit uncertainty in the underlying alignment data.
- A self-contained, offline HTML reader.
- A reproducible build using standard Python.

I regenerated both the TEI and the HTML. Both were byte-identical to the supplied copies.

Our existing reader (`yhgl/mockup/app.js`) still uses twelve archived v1 examples and attempts to look up inflected Greek words directly.

Koine Mark solves that fundamental problem.

## 3. Textual & Translation Divergences

### Mark 1:41 — Textual Discrepancy

The reader gives:

> ὀργισθεὶς — be angry / moved with pity (1:41, textually disputed)

It aligns this word with Latin *misertus*, with **high certainty**.

There are three distinct propositions here:

| Witness / Source | Reading & Translation |
| --- | --- |
| SBLGNT | ὀργισθείς — becoming angry |
| Alternative Greek reading | σπλαγχνισθείς — moved with compassion |
| Clementine Vulgate | *misertus* — having compassion |

Nabu's local SBLGNT apparatus explicitly records the competing Greek readings.

YHGL already possesses separate entries for ὀργίζω (`yhgl/lexicon/omicron-v2.json:6256`) and σπλαγχνίζομαι (`yhgl/lexicon/sigma-v2.json:7764`).

This is precisely why we developed the distinction between attestation, reported reading, and parallel.

A student could otherwise leave the reader believing that ὀργίζομαι can mean *have compassion*.

### Mark 1:16 — Translation Expression

> ἀμφιβάλλοντας — *mittentes retia*

The reader connects ἀμφιβάλλοντας to *mittentes*. The noun *retia* remains unlinked.

Our existing YHGL entry (`yhgl/lexicon/alpha-v2.json:15661`) already cites this exact occurrence and gives **casting a net**.

Here we could demonstrate how a single Greek verb finds expression in a Latin phrase. This is considerably more interesting than a simple bilingual lookup.

### Mark 1:7 — Textual Witness Comparison

Koine Mark has:

> *Venit fortior post me*

Nabu's Clementine has:

> *Venit fortior **me** post me*

The Greek has two occurrences of μου.

I checked the online sources. [Saintapedia](https://saintapedia.org/wiki/Source:Clementine_Vulgate,_Mark_1), which Koine Mark used, genuinely omits the first *me*. [Another Clementine transcription](https://douayrheims.org/vulgata/marcus/1/) includes it.

Koine Mark has faithfully reproduced its source. The sources themselves disagree.

That is an excellent practical demonstration of why we retain provenance.

## 4. Engineering Considerations

There are three things I would address before extending this to Mark 2–16.

**The alignment confidence disappears during publication.**
The XML contains 536 high-certainty and 49 low-certainty links. The HTML builder (`koine-mark-80f3cce/tools/build.py:43`) discards that distinction. Consequently, Mark 1:9 confidently highlights *est* when the reader selects Ἰορδάνην. Even some high-certainty links are questionable: at 1:44, μηδέν is linked to *nemini*, while μηδενί remains unlinked.

**The ODD is more aspirational than operational.**
The ODD (`koine-mark-80f3cce/data/odd/koine-mark.odd.xml`) is a useful encoding guide. However, the builder reads its presentation parameters and essentially counts them. I changed a rendering class in a temporary copy and the resulting HTML remained byte-identical. There is also no implemented schema-validation stage.

**Manual corrections are vulnerable to regeneration.**
The importer rewrites the entire TEI file. Hand-corrected alignments could disappear on the next import. Editorial corrections deserve their own persistent file.

## 5. YHGL OSIS Transcription Audit

Koine Mark's Greek agrees with Nabu's SBLGNT throughout all 45 verses, allowing for five apostrophe-character differences.

Our existing Mark OSIS (`yhgl/mark-osis.xml`) deserves another visit. For example, it contains:

| Verse | YHGL OSIS | Published WH Transcription |
| --- | --- | --- |
| 1:10 | ἐκ τοῦ ὕδατου | ἐκ τοῦ ὕδατος |
| 1:12 | εἰς τὴν ἐρήμῳ | εἰς τὴν ἔρημον |

These are apparent transcription errors, confirmed against [Westcott and Hort at CCEL](https://www.ccel.org/ccel/westcott/gnt/files/mark/mark_1.htm).

We should mark our existing OSIS demonstration texts as provisional until Pamphilus has checked them.

## 6. System Architecture & Integration

| Component | Responsibility |
| --- | --- |
| **OSIS** | Biblical texts, editions, and canonical references |
| **Koine Mark TEI** | Individual words, morphology, and alignment |
| **YHGL v2** | Headwords, senses, explanations, and lexical evidence |
| **Nabu** | Research library, concordance, and comparative witnesses |
| **Pamphilus** | Source retrieval and verification |
| **Jerome** | Philological judgement and disputed readings |
| **HTML** | Generated reader for ordinary use |

The system architecture maintains project independence while establishing integration points during compilation.

The resulting reader could offer three progressively deeper levels:

- **Tap** — parsing, contextual gloss, and Latin counterpart.
- **Expand** — YHGL dictionary entry, alternative senses, and attestations.
- **Investigate** — textual variants, translation history, patristic reception, and supporting sources.

Everything necessary for ordinary reading could still be packaged offline. Nabu could remain a research and editorial dependency.

## 7. Pilot Recommendations (Mark 1)

Mark 1 serves as the primary integration pilot using YHGL v2.

**Make Mark 1 our integration pilot. Keep v2. Defer v3.**

Before adding further chapters:

1. Connect all 239 lemmas to YHGL.
2. Preserve alignment confidence in the reader.
3. Introduce persistent editorial corrections.
4. Have Pamphilus verify both texts.
5. Have Jerome review contextual senses and exceptional alignments.
6. Use Mark 1:41 as a compulsory test of how we communicate textual uncertainty.

The primary objective of the integrated platform is providing an intuitive interface for standard reading while equipping users with analytical tools to inspect textual, translation, and interpretive variants.

## 8. Multi-Passage Corpus Analysis

| Corpus Metric (13 Chapters) | Result |
| --- | ---: |
| Chapters (Matthew, Mark, Luke, John 1–3; Gen 1) | 13 |
| Verses | 486 |
| Greek tokens | 8,278 |
| Distinct lemmas | 1,124 |
| Tokens reaching YHGL v2 | **98.84%** |
| Unmatched lemmas | 37 |
| Low-confidence alignment pairs in supplied edition | 1,442 |

The eight correspondence mappings from our Mark 1 experiment have held up rather well.

## 9. Key Case Study: Genesis 1:2

**Genesis 1:2** illustrates exactly why English should be optional.

- Greek — ἀόρατος καὶ ἀκατασκεύαστος
- Latin — *inanis et vacua*
- English — *void and empty*

The English can easily obscure what the Greek actually says. Moreover, the supplied morphological analysis identifies both Greek adjectives as masculine, although they agree with feminine γῆ.

I've corrected their contextual analysis in the reading copy and flagged the translation divergence.

## 10. Output Deliverables & Resources

- Reader (`yhgl-reading-copy/index.html`)
- Editable marginalia (`yhgl-reading-copy/marginalia.xml`)
- 37 unmatched lemmas for review (`yhgl-reading-copy/unmatched-lemmas.tsv`)
- Reproducible builder (`yhgl-reading-copy/build.py`)

Desktop and mobile interaction tests passed. All 486 verses retain their supplied Greek, Latin, and English wording. Both original projects remain untouched.

**My verdict:** this is now a convincing foundation for a serious reading companion. I'd spend the next round of effort on contextual glosses and editorial notes before increasing the corpus again.
