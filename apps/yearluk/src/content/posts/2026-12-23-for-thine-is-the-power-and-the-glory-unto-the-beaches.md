---
title: "For Thine Is the Power and the Glory, Unto the Beaches"
author: salopst
pubDatetime: 2026-12-23T09:25:00Z
modDatetime: 2026-12-23T09:25:00Z
origin: astro
description: "Testing pyaegean's neural Ancient Greek ONNX model on Didache, 1 Clement, Luke 2, and Acts 7 — and why gating its Koine output with YHGL catches every Homeric hallucination."
image:
  src: "../images/2026-12-23-unto-the-beaches-nativity.png"
  alt: "An ironic oil-painting-style Nativity scene set on a sunset beach under a palm-frond shelter strung with fairy lights, with Mary and Joseph tending the swaddled Christ child in a manger by lantern light while beachgoers gather around a charcoal kettle barbecue in the background."
tags: ["koine", "YHGL", "Greek", "patristics", "polyptychon", "Python", "NLP"]
---

Christmas is two days away. St Stephen's Day is three. And I've spent the morning watching a neural Ancient Greek parser send the Lord's Prayer on holiday.

The package is [`pyaegean`](https://pypi.org/project/pyaegean/), version `0.85.3`, imported as `aegean`. It's a tidy Apache 2.0 Python toolkit with an opt-in ONNX model, `grc-joint-v4`, that runs part-of-speech tagging, morphology, dependency parsing, and lemmatisation on CPU with no PyTorch in sight. My interest was boringly practical. Our NT texts already have human-curated MorphGNT and MACULA annotations behind them, so we don't need a neural guesser there. The fifteen [Apostolic Fathers](https://polyptychon.org/patristics/) on our [Polyptychon](https://polyptychon.org/) shelf, though, are untagged Greek. If an offline ONNX model could manage a decent first pass over [*Didache*](https://polyptychon.org/patristics/didache/didache.html) and [*1 Clement*](https://polyptychon.org/patristics/i-clement/i-clement.html) and feed our Hellenistic Greek lexicon (YHGL), that would save a lot of tedious manual wiring.

It loaded from cache in 2.4 seconds. It then chewed through *1 Clement* 20.1–3, that stately Stoic bit about the heavens and the choirs of stars keeping their appointed courses, without missing a single lemma. Forty-four out of forty-four. `διοίκησις`, `παρέκβασις`, `ἐξελίσσω`, `ἐπιτάσσω`, `ὁρισμός`: all dead right. Its morphology and dependency trees were solid across the board, too.

Then I fed it *Didache* 8.2, which carries the Lord's Prayer.

That is where the model's Perseus and Classical training data decided it had heard quite enough of this late-first-century church Greek and went looking for Homer instead.

- `αἰῶνας`, "ages", came back as **`ἠιών`**, "shore" or "beach". So *Didache* 8.2 now closes *"for thine is the power and the glory, unto the beaches."* Very Australian Boxing Day BBQ. Less ideal for Midnight Mass.
- `ᾧ` in *1 Clement* 13.2, "with what measure ye mete", got lemmatised as **`ἑός`**, the Homeric possessive, rather than the plain relative `ὅς`.
- `γενηθήτω`, "thy will be done", went back to Attic `γίγνομαι` instead of Koine `γίνομαι`. Fair enough, if a bit posh.
- `εὐαγγελίῳ` mutated into `εὐαγγήλιον`. Meanwhile `ἐπιούσιον`, the single most fought-over word in the Lord's Prayer, dropped an iota to become `ἐπούσιος`.

Worse still, the neural edit-rule stage seems to hold a personal grudge against Koine `-θη-` passives. Give it an aorist or future passive of mercy, hallowing, or judgement and it starts inventing verbs nobody in antiquity ever conjugated:

- `ἁγιασθήτω`, "hallowed be" → `ἁγιαέω`, instead of `ἁγιάζω`
- `δοθήσεται`, "it shall be given" → `δοίθω`, instead of `δίδωμι`
- `κριθήσεσθε`, "ye shall be judged" → `κριίθω`, instead of `κρίνω`
- `χρηστευθήσεται`, "kindness shall be shown" → `χρηστευθίζω`, instead of `χρηστεύομαι`
- `μετρηθήσεται`, "it shall be measured" → `μετρηθέω`, instead of `μετρέω`

Since it's nearly Christmas, I ran Luke 2:10–14 through it as well. Almost spotless... right up until the Nativity itself. `ἐτέχθη`, "unto you *is born* this day in the city of David a Saviour", comes from `τίκτω`. It hit the same `-θη` wall and came back as **`τέσσω`**. Unto you is *τέσσω*'d this day a Saviour. `ὑψίστοις`, "in the highest", also stayed stubbornly unlemmatised, though at least the angels got `εὐδοκία` right.

St Stephen, oddly enough, fares much better. His feast is on the 26th. As a Hellenistic Jew (Acts 6), he's practically the patron saint of the exact Greek register we're working in. Run Acts 7:59–60 through `pyaegean` and the model handles his whole martyrdom without breaking a sweat: `ἐλιθοβόλουν` → `λιθοβολέω`, `Στέφανον` → `Στέφανος`, `στήσῃς` → `ἵστημι`, `ἐκοιμήθη` → `κοιμάω`. The only thing it shrugs at is the vocative `Ἰησοῦ`, which it leaves as `Ἰησοῦ`. Apparently stoning and kneeling are respectable Classical prose. It is only Christmas birth, daily bread, and eternity that make a Perseus-trained tagger drift back toward the wine-dark sea.

Unattended on Koine or Patristics, then, `pyaegean` is a firm no. Nobody wants a reader app glossing eternity as a stretch of coastline.

As a first-pass draft tagger gated by YHGL, though, it's surprisingly handy. When I checked the model's output against our 8,103 YHGL headwords, **every single one** of those hallucinations failed lookup immediately and popped straight out as a miss. Not one slipped past silently. Pair `pyaegean` with a small per-work override table and a human review pass, the same pattern we already use for Mark and Matthew, and it cuts out most of the donkey work of tagging the Apostolic Fathers.

Good King Wenceslas can keep the deep and crisp and even snow on the Feast of Stephen. `pyaegean` can keep an eye on the beaches, as long as YHGL checks its homework.
