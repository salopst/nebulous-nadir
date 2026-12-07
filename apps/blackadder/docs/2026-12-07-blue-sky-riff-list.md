---
title: "Blue-sky riff list for the Blackadder subdomain"
description: "Optional fun ideas for the Blackadder site; some doable, some not, none a commitment."
date: 2026-12-07
status: blue-sky, not a roadmap
tags: ["blue-sky", "fun", "quotes", "Astro", "future"]
---

# Blue-sky riff list for the Blackadder subdomain

This is a playground, not a commitment, roadmap, or promise of implementation. Some of this is doable, some is nonsense, and that is fine. The point is to give the subdomain personality while leaving the transcripts authoritative.

## House tagline

Use the family motto as the site's recurring tagline:

> **Veni Vidi Castratavi Illegitimos**

An English gloss may be offered as an approximate joke translation, not as a definitive scholarly rendering:

> I came, I saw, I castrated the illegitimate.

The Latin is part of the artefact. Do not silently “correct” it to make it grammatically tidy. If a note is wanted, say that it is pseudo-Latin and that `castravi` would be the more usual classical form.

## Quote and reading experiences

### Quote of the Day

Generate a stable daily quote from the transcript JSON, with:

- quote, character, episode, scene, and source link;
- a permalink such as `/quotes/2026-12-07`;
- optional MPV/video timestamp for “hear it” playback;
- a copy-quote button with attribution.

Use a deterministic date hash, not a fresh random quote on every reload. Prefer Europe/London for the date. Exclude fragments, `[????]` material, and editorial notes.

Variants:

- **Cunning Plan of the Week** — a longer scene and a short note on how the plan went wrong.
- **Nursie's Little Lesson** — a short, ridiculous quote.
- **On This Day** — a quote tied to the original broadcast date.
- **Scene Roulette** — “Read a random scene” and “give me another.”
- **Rehearsal Mode** — hide action, show only dialogue, or highlight one character throughout.

### The Moustache Museum

A daily portrait with an associated quote and a link to the character's episode history. Use the existing character stills, proper alt text, and no autoplay or decorative flashing.

### Turnip Tracker

Follow recurring motifs across the series: turnips, “cunning plan,” “Bob,” “woof,” “dung,” and characters who were definitely not dead. Show the actual lines and scene links, not just counts. Present it as a motif explorer, not an instruction to drink alcohol.

### Quote-to-video deep links

Every quote can offer three paths:

1. transcript scene;
2. MPV-compatible timestamp;
3. surrounding dialogue or short clip, if rights permit.

Playback is always opt-in. No autoplaying music or video.

## Ratings and play

### Turnips, not stars

Anything rated should use **turnips, not stars**:

- 1 turnip — “rather questionable”;
- 2 turnips — “not completely hopeless”;
- 3 turnips — “surprisingly tolerable”;
- 4 turnips — “a very cunning specimen”;
- 5 turnips — “the whole damn dynasty.”

Episode and character votes can be stored locally as “your turnip tally,” without pretending to be a global consensus. If aggregation is ever added, make its scope and privacy implications explicit.

### Character Top Trumps

Display character cards with deliberately unscientific traits:

- Cunning
- Fashion
- Swordplay
- Sycophancy
- Beard power
- Moustache
- Historical accuracy
- Actual Wally factor
- Baldrick-ness
- Turnip affinity

Use characters, not real people, and always link a trait back to an actual quote or scene where possible. “Baldrick-ness” and “Actual Wally factor” are editorial jokes, not analysis.

### The Black Seal Society

Award local achievements for reading episodes, finding quotes, or completing a character quiz:

- Master of the Turnip
- Squire of the Secret Seal
- Knight of the Rotten Turnip
- Defender of Dumpling Lane

Keep these in local storage unless there is a genuine reason for accounts.

## Recipes and domestic science

### Mrs Miggins' Recipe Book

A fan-made recipe collection, clearly labelled as invention rather than historical fact:

- Miggins' Garlic Pudding
- Nursie's Little Dumplings
- Turnip à la Blackadder
- Baldrick's Thursday Stew
- Ego Pie
- The Archbishop's “Healthy Alternative”
- Mrs Scratchit's Tiny Tom Tarts
- The Black Seal Secret Sauce
- Prince George's Regency Trifle
- A Completely Ordinary Sausage Roll

Possible presentation choices include illustrated recipe cards, a “substitute ingredients” game, and a rating of **one to five turnips**, with notes on whether the result is edible, suspicious, or merely an idea. Do not present invented recipes as canonical or offer unsafe medieval food advice. A proper modern recipe can be supplied separately and marked as fan-created.

### The Bishop's Banquet

A themed menu for each episode, with quotations and a warning that some items are “best served with a little horse.” This is an excuse for food jokes, not a serious cooking guide.

## Advice and etiquette

### Ask the Wisewoman

An agony-aunt page where visitors describe a problem and receive an “omen” assembled from actual quotes. Present it as fortune-cookie entertainment, not divination or advice.

Possible features:

- “Will my plan work?”
- “Should I marry him?”
- “Is my servant a complete git?”
- “Will there be turnips?”

### Ask Doctor Leech

The medical equivalent, with entirely fictional advice:

> Take two leeches and avoid any further contact with the medical profession.

No real medical, legal, or psychological advice. Every response should be marked as satire.

### Prince George's Guide to Fashion

A guide to Regency clothing, wigs, trousers, and being an absolute disgrace. Include costume cards, quotes, and a “would the Prince approve?” toggle. Avoid body shaming; the joke is the fashion, not anyone's body.

### What Would Blackadder Do?

Scenario cards based on real situations from the episodes. Visitors choose an action and are shown the relevant quote or scene. Do not invent new dialogue for the characters.

An optional **What Would Jesus Do?** comparison can be considered if it remains respectful and does not turn into religious instruction. The Blackadder version should stay morally dubious.

## History and alternative history

### The Historical Accuracy Department

A timeline showing:

1. the historical event;
2. Blackadder's interpretation;
3. what changed because of the time travellers.

This is especially suitable for *Back & Forth*, where “close enough” is not the same as evidence. Label speculation as speculation.

### Who's the Bastard?

An interactive family tree with disputed and uncertain ancestry clearly marked. Include Edmund, Henry, the Baldrick line, and the various descendants. Toggle between “what the episode claims” and “what the evidence supports.”

### Blackadder and The Shadow: Made It?

A fan-fiction experiment exploring an alternate relationship between Blackadder and the Shadow. Start with text or a storyboard before considering animation. Any AI-assisted scene must be labelled prominently as synthetic fan fiction, never as BBC footage, a real script, or an authentic performance.

Do not clone an actor's voice or create deceptive photorealistic performances. If video is ever made, use clearly stylised animation, licensed assets, human review, and a visible explanation of what was generated.

### A Tour of the French Embassy

A fictional guided tour inspired by *Nob and Nobility*: rooms, guards, diplomats, suspiciously convenient hiding places, and quotes from the episode. Treat it as an interactive story map, not a real embassy or a documentary.

Possible rooms:

- the Hall of Convenient Ceremonies;
- the Gallery of Unfortunate Misunderstandings;
- the Embassy's Absolutely Authentic Historical Collection;
- the servants' entrance, which is definitely not being watched.

## Small dynamic touches

- **Lord Flashheart's Arrogance Index** — a clearly editorial gauge from “mere boast” to “supersonic ego” to “woof.”
- **The Royal Decree** — a typewriter-and-seal quote card with source attribution.
- **Official Cunning Plan Certificate** — a printable card naming the recipient and supporting quote, with customised wording labelled as a personal card, not an official transcript.
- **Theme-of-the-Day** — subtle seasonal colours or a small character sigil, with a reduced-motion option.
- **Hidden Mad Gerald Notes** — occasional notes in HTML comments or scene margins, not popups.
- **Blackadder's English Heritage** — interactive character and cast cross-links, aliases, and episode references.
- **The Whole Damn Dynasty reading tracker** — local progress and streaks, without accounts or public rankings.

## Static-friendly implementation notes

Most of the fun can be done without a backend:

- generate quote JSON from the transcripts and AST;
- use a deterministic daily index for quote/portrait selection;
- store votes, reading progress, and achievements in local storage;
- link everything back to the transcript and, where available, MPV timestamps;
- provide reduced-motion and keyboard-accessible versions;
- keep audio/video opt-in;
- never present generated text as an actual Blackadder quotation;
- do not upload recordings, clips, or user data without permission and a rights check.

The more extravagant ideas—AI video, animated embassies, and alternate timelines—should remain downstream of the readable, verifiable site. If a joke stops being fun, delete it rather than turning it into a project.
