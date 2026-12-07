---
title: "Fountain house style - Blackadder transcription set"
author: salopst
pubDatetime: 2026-11-30T03:51:16Z
modDatetime: 2026-12-05T00:00:00Z
origin: github
version: 2.4
description: "Version 2.4 house style for accurate, consistent Blackadder episode transcriptions in Fountain."
tags: ["transcription", "screenwriting", "Fountain", "Blackadder"]
---

# Fountain house style - Blackadder transcription set

**Version 2.4 - 5 December 2026** (supersedes all other versions)
**Status: current editorial standard.** Sections 1-14 are normative. Appendices are supporting, advisory or awaiting formalisation, and are marked as such; where an appendix and a section disagree, the section wins. Episode files keep their current revisions until reviewed and promoted separately.

IMPORTANT IF A FILE APPEARS TO PASS THIS GUIDE, SET ITS `set version` TO 2.4 AND INCREMENT ITS `file rev`.

This guide governs the transcription and markup of the Blackadder episode set. Its purpose is to keep the scripts readable, faithful to the broadcasts, and consistent without making the dialogue sound more polished than it was. It is also the handoff document for agents that check `.fountain` files, so rules are written to be testable and carry IDs (Appendix C).

Read this guide before editing a `.fountain` file. It defines project conventions on top of [Fountain syntax](https://fountain.io/syntax/). When a project convention differs from Fountain's default, the convention is intentional; the file must still parse as the intended element.

## 1. Editorial principles

- These are transcriptions of broadcast episodes, not shooting scripts or adaptations. The performance and broadcast are the authority for spoken words, vocalizations, captions, action, and sequence.
- Preserve what is heard, including grammatical oddities, archaic wording, jokes, comic credit phrasing, and deliberate mispronunciations. Do not improve the writers' dialogue.
- **Words, not accents.** Transcribe the words performed, not how a performer's accent or dialect realises them. A dropped or altered sound that is only pronunciation is not recorded. Do not respell dialogue phonetically.
- **Deliberate markers are kept.** Keep a non-standard form when it works as a distinct word or a deliberate, repeated marker of the character (a comic mispronunciation the script treats as a joke, an invented or foreign-flavoured interjection). Test: would the form read as the same word in any performer's mouth, or is it specific to this character, joke or episode? If it is a character or script marker, keep it. If it varies only with the performer's accent, use the standard spelling.
- **When sources disagree.** The broadcast decides. Subtitles, fan transcripts and databases are leads only (section 2) and cannot override what is heard. Record the competing reading as a `CONFLICT` entry in the episode's history file (section 9) and keep the broadcast reading.
- **Worked examples** (from *Blackadder's Christmas Carol*; the rulings themselves belong in that episode's history file): a character's dropped `r` in `Marmidons` is accent, and neither the subtitles nor fan sites record it, so `Marmidons` stands. A character's `Dem!` for `Damn!` is preserved because it reads as a deliberate marker of that character's German origin.
- Change a word only when audio or a reliable production source establishes a transcription error. Record the original reading, corrected reading, evidence, date and reason in the history file.
- Distinguish what is heard or seen from what is inferred. Do not turn an uncertain speaker, actor, word, location or date into a fact by normalizing it.
- Keep editorial discussion out of the visible script. Uncertainty is carried by the markers in section 4; commentary goes in an inline `[[TAG]]` (section 9.2); history, decisions and research go in the history file. Keep reviews and task instructions in separate documents.
- Inline notes are the flex channel. They are for exceptions, edge cases and one-off oddities. Do not build structure out of them.

## 2. Authority, sources and precedence

### 2.1 Precedence when rules collide

Higher beats lower:

1. What the broadcast shows or says (words, captions, credits as broadcast).
2. Preservation of uncertainty: never convert a guess into fact.
3. Parser-safety rules: a line must parse as the intended element.
4. House punctuation, encoding, capitalization and number-form rules (section 4).
5. Convenience and tidiness.

Example: a misspelling of a real person's name in the credits is left untouched in the credits boneyard; a corrected form may be given in the cast file, and the correction is recorded as an `EMENDATION`.

### 2.2 Sources

Use sources according to what they can establish:

1. The broadcast recording is primary for dialogue, action, sequence, captions, and what is actually performed.
2. On-screen end credits are primary for the credits as broadcast, including intentionally comic credit wording.
3. Derivative evidence taken from a verified local recording - timecodes, stills, a fresh transcript of the master - is primary, provided it is corroborated against another source and the derivation is recorded in the history file.
4. BBC Programme Index / Genome and the underlying Radio Times listings are primary evidence for the BBC's published schedule. Treat a listing as evidence of the scheduled transmission; corroborate actual transmission where the episode may have been rescheduled. Reliable contemporary production records can establish other metadata not shown in the episode.
5. The project series synopsis and series cast reference (Appendix A) are useful cross-checks, not substitutes for the primary source. Both may contain unresolved notes or differ from another source.
6. Fan sites and general episode databases are leads. Check their episode numbering, dates, role labels and spelling against stronger evidence. They may corroborate or prompt a check; they never settle a question against the broadcast.

When reliable sources conflict, preserve the evidence and record the discrepancy. Do not silently choose the page that agrees with the current header. Use an evidence status from this controlled list: `primary`, `secondary`, `unverified`, `disputed`; state what evidence would resolve an open item. Never claim audio verification when the recording was not checked.

## 3. Who checks what

### 3.1 Agents and humans

**Agents can check and fix:** markup and parse structure, blank-line boundaries, scene numbering, encoding and punctuation, vocative capitalization, number forms, title-page field order, consistency between script cues, the Dramatis Personae and the cast reference, cross-file consistency (section 9), and leaked review text.

**Agents must flag, never resolve:** a doubtful word, speaker identity, performer identity, caption wording, or any difference between sources. Flag it in the history file with status `unverified` or `disputed` and leave the dialogue unchanged.

**Humans only; agents must not claim these:** audio verification, checking credits against the screen, confirming a broadcast date against primary schedule evidence.

### 3.2 Review scope tokens

Every review pass records exactly the scopes it covered, using only these tokens. A scope that is not listed is unchecked.

- `MARKUP` - syntax, parse and lint only.
- `METADATA` - title page and set header checked against sources.
- `CAST-XCHECK` - script cues compared with the Dramatis Personae and cast reference.
- `CREDITS-SCREEN` - closing credits checked against the screen.
- `AUDIO` - dialogue checked against the recording.
- `BROADCAST-DATE` - date checked against primary schedule evidence.

A markup review never implies that dialogue has been audio-verified. An agent-only pass must not list `AUDIO` or `CREDITS-SCREEN`.

## 4. Encoding, spelling, punctuation and whitespace

The UTF-8, punctuation and whitespace rules apply to `.fountain` script files, not to Markdown documentation or research notes.

- **Lexical content is fixed; orthographic presentation follows house rules.** Lexical content is which words are spoken, in what order and in what form, including archaisms, slips and deliberate mispronunciations. Orthographic presentation is capitalization, number forms and punctuation style. Never change lexical content to impose a style. Always apply the house rules to presentation. Where a house rule would alter lexical content, keep the spelling and add a `[[VARIATION]]` note.
- `.fountain` files must be valid UTF-8. Preserve diacritics, accented letters, non-English words and proper names as established by the source. Spanish inverted punctuation (`¿`, `¡`) and other source-language punctuation are preserved. Do not strip diacritics or transliterate to ASCII.
- Use typewriter-composable punctuation for English text: straight apostrophes and quotation marks, not curly or smart quotes; no non-breaking spaces or typographic en/em dashes.
- Use `(C)` for copyright, not `©`.
- Use a spaced hyphen ` - ` for a spoken interruption or parenthetical dash. Do not substitute `--`, an en dash or an em dash. Keep lexical hyphens in compound words, such as `black-hearted`.
- Use three periods `...` for an ellipsis, not a single-character ellipsis. Preserve other punctuation as performed or established by the source.
- Use British spelling in editorial descriptions and production notes. Do not respell dialogue to enforce British spelling.
- Preserve the production's intentional oddities and proper names where the episode supports them (the project glossary, Appendix B, lists the known cases).
- **Whitespace.** Indent with spaces, never tab characters; the indent is two spaces. No trailing whitespace on any line. End the file with exactly one newline. Put a blank line after the last title-page field.
- Editors: Emacs.

### 4.1 Uncertainty markers

Two question marks `??` is the grep token for editorial work. Use only these forms:

| Form | Use |
|---|---|
| `(word??)` | a doubtful word |
| `(??)` | a wholly unintelligible word |
| `(... inaudible??)` | an unintelligible passage |
| `[NAME OR NAME?]` | a doubtful speaker, in the cue position |

Put a marker immediately after the word it qualifies. A bracketed cue keeps any extension inside the bracket: `[DARLING? (O.S.)]`. Markers are preserved verbatim from the source; legacy forms `[?]`, `[????]`, `(???)` and `(word?)` are converted to these during review and the conversion is not an emendation.

### 4.2 Capitalization and number forms

- **Titles, institutions and vocatives.** Capitalize a title when it is (a) a direct-address vocative (`Yes, my Lord.`) or (b) names a specific office or body (`the King`, `the Church`, `the Crown`, `the Court`). When both apply, capitalize. In any other use it stays lower case (`a lord`, `the lords of the realm`, `my father said`). Test: if the word could be replaced by the person's name in direct address, it is a vocative. Vocatives include `Fatso`, `my Lord`, `my Lady`, `Your Majesty`, `Mother`, `Father` and `Sir`.
- **Spoken numbers.** Write spoken numbers, years and currency as words as spoken: `ten pounds`, `seventeen`, `twenty thousand years`, `fourteen ninety-two`. Do not use currency symbols in dialogue. Metadata years, credit years and production identifiers keep their numerals.
- **Dates.** In metadata, notes and logs, use ISO 8601 dates (`2026-12-05`). Broadcast times use 24-hour `HH:MM` with the channel.

## 5. Files, names, numbers and revisions

### 5.1 Names and numbering

- Use lowercase kebab-case: `sxxeyy-episode-title.fountain` for series episodes and `special-NN-title.fountain` for specials. Interviews use `interview-NN-title`. Archived originals are exempt from renaming and keep their existing names unless a separate archival naming change is approved.
- Preserve the repository's established episode/catalogue numbering. It is an identifier, not proof of original broadcast order. Where an archived or external source uses a different number for the same special, note it in the source ledger.
- Use one term per concept: **catalogue number** (the established episode identifier), **file number** (position in the set manifest), **original broadcast date**, **series** (not season). The title-page catalogue number, file number, transcription draft date and original broadcast date are separate facts. Verify each independently; never derive one from another.
- `file: N of M` uses the set manifest's sequence and total. The set manifest is the project's list of all files in the set (location: see Appendix D). Do not guess or update the total from the files in one folder.

### 5.2 Versions

- `set version` is the shared set-wide editorial version, format `MAJOR.MINOR` (for example `2.4`). A set may not claim a MAJOR the guide has not reached. Change it only as part of an explicitly approved, consistent rollout; version labels must not imply that untouched files have been reviewed.
- `file rev` is the individual file revision, format `rN` (for example `r4`). Legacy revision labels (such as `0.7`) are mapped to this scheme at migration, and the mapping is recorded in the history file.
- Both keys are lower case in the header boneyard. There is no `STATUS:` header key; verification state lives in the title-page `Status:` field only (section 10).

### 5.3 Per-show layout

Each show (episode, interview or special) has the layout below. Entries marked *required* must exist; the rest are present when the evidence exists.

    special-NN-title/
    ├── special-NN-title.fountain          required
    ├── special-NN-title.cast.md           required; composite of DP and closing credits, versioned from 1.0
    ├── special-NN-title.synopsis.md       required
    ├── special-NN-title.history.md        required; append-only dated log (section 9)
    ├── special-NN-title.mkv               optional local working file
    └── archived-originals/                source copies, never altered
        ├── online/
        │   ├── source-ledger.md           required when any online source is archived
        │   ├── <source>-<identifier>.html / .json / .srt / .zip
        │   └── ...
        ├── special-NN-title-asr.fountain
        └── special-NN-title-subtitles.jsonl

Sidecar names use `<basename>.<role>.md`. Existing `-cast.md` and `-synopsis.md` names are tolerated until a separate approved rename.

**Recordings.** A local master (`.mkv`) is a working file and is not required in the repository, because redistributing it may raise copyright questions. Derivative evidence from it is gospel once corroborated (section 2.2), and the derivation is logged. The master's identity - source, aspect ratio, laugh-track state - is recorded in the history file at first use so a later reader can tell which text was consulted.

### 5.4 Synopsis

The one-line `=` synopsis in the script is a short extract of the `.synopsis.md` file, not a separate text. Keep it to one or two sentences on a single source line, present tense, no editorial comment. The `.synopsis.md` file may be longer.

    = On New Year's Eve 1999, a character claims to have built a time machine and bets his guests that he can retrieve historical objects. Their meddling alters history, so they travel again to restore the timeline.

### 5.5 Cast file

The cast file is a structured, merged composite of the Dramatis Personae and closing-credits boneyards. It is canonical for role and performer identification (section 8) and is versioned from 1.0. It is where a corrected spelling is given when the screen credit misspells a real name; the credits boneyard itself is not altered (section 11).

## 6. Scene headings and transitions

Use a numbered, forced scene heading for each scene:

    .SCENE 1 - INT. LOCATION - TIME

- A leading period forces a Fountain Scene Heading. `.SCENE` is valid. The period is not displayed in formatted output. Some parsers require the period to be followed immediately by a non-space character; keep it adjacent.
- Put a blank line before and after every scene heading.
- Use location first, then time. Time is optional when the episode does not establish it: `.SCENE 2 - INT. CASTLE CORRIDOR`.
- **`INT.` / `EXT.` are optional but strongly preferred.** Include the prefix whenever the location is clearly interior or exterior. Omission is acceptable for a montage, a mixed or abstract location, or where the prefix would be guesswork. Never guess a prefix to satisfy the preference.
- Use a comma for nested locations: `.SCENE 3 - INT. KING'S BEDCHAMBER, TOWER OF LONDON - NIGHT`.
- Number scenes in the episode's broadcast sequence, starting at 1. A new scene is a meaningful change of place or time, not every camera angle or brief reaction shot.
- Use concise uppercase action for a very brief cutaway within a continuous scene. Do not invent scene breaks for flashes or reaction shots.
- Do not create act headings or act breaks unless they occur in the broadcast. A technical page break is not an act label.

Fountain uses `>` in two ways. A leading `>` forces a Transition. A leading `>` together with a closing `<` makes centered text:

    >CUT TO:

    > OPENING CREDITS <

    > TWELVE MONTHS LATER. <

- **Centered text is for what appears on screen as text**: title and credits cards, on-screen captions, signage rendered as a card, lyric lines (section 7). A centered line must both open with `>` and close with `<`, with no trailing space after the `<`.
- **Transitions are reserved for actual cuts and wipes** the broadcast marks. A visible card is centered text, not a transition. `>CUT TO:` is doubly marked and parses as a Transition.
- Spoken or narrated captions use a speaker cue and dialogue.

## 7. Action, dialogue and performance directions

- Action describes what can be seen or heard.
- **Uppercase action** is used for (1) converted bracketed stage directions, (2) concise sound and visual cues, and (3) a brief cutaway within a continuous scene. Use sentence case only for a descriptive action sentence with a subject and verb that describes ongoing business. Test: a single event or cue is uppercase; a described piece of continuing business is sentence case.
- Fountain can mistake an all-uppercase action paragraph for a Character cue when the blank-line structure makes it look like one. Prefix it with `!` only when needed to force Action, and check the rendered result. Do not use `!` as decoration.
- A standalone uppercase action line must be followed by a blank line before a standalone note. Without that boundary a parser can treat the uppercase line as a Character cue and the note as Dialogue:

    OPENING TITLES AND THEME

    [[NOTE: theme arranged for full orchestra; see series-02-theme-music.md]]

- Character cues are uppercase, on their own line, with no colon. Use script cues consistently within an episode. Add extensions in parentheses, such as `NARRATOR (V.O.)` or `VOICE (O.S.)`, when supported by the broadcast.
- **A doubtful speaker takes a bracketed cue**: `[NED OR JACK?]`, `[DARLING? (O.S.)]`. The bracket, the `?` and any extension are part of the cue and are reproduced exactly in the Dramatis Personae. Where no speaker can be proposed at all, use `UNKNOWN` as the cue.
- Dialogue starts on the line after its cue. Preserve intended dialogue line breaks, but do not import source-layout or performance blank lines blindly. A blank line ends a dialogue block. Do not use two-space blank lines to hold a gap within dialogue (editors and diff tools strip trailing whitespace); end the block and continue under a `(CONT'D)` cue.
- Put a brief delivery or vocal direction in parentheses on its own line beneath the cue or dialogue it qualifies: `(quietly)`, `(to a guard)`. Parentheses embedded in a dialogue line are not a separately parsed Parenthetical.
- For an interruption that is not dual dialogue, prefer a parenthetical on its own line naming the words it overlaps, rather than a standalone `[[note]]`. This gives precise performance direction without inventing dual-dialogue syntax. Do not put `^` at the interruption point: Fountain's caret belongs after the second character cue in true dual dialogue.

    ROBIN
    Fire away! One final question before I impale you with my magnificent weapon - and I'm not talking about my enormous -

    BLACKADDER
    (starting over "about my enormous")
    Yes, yes, I know you're not.

- Put physical business, blocking and longer gestures in action, not in long parentheticals. If action interrupts a speech, resume the dialogue under a new cue for the same speaker.
- Expand source abbreviations only when the speaker's identity is certain. Do not silently merge generic labels such as `LORD 1` and `ROSS` because a cast list contains both.
- For simultaneous speech use one combined cue on its own line, such as `CHARACTER A AND CHARACTER B`, followed by the dialogue. Do not add a colon or inline the dialogue. Keep overlapping dialogue sequential if the source does not provide a reliable readable overlap; do not invent simultaneity.
- Use `~` at the beginning of each lyric line. `~` is a project convention, not part of Fountain. A lone `~` is not a portable stanza separator. Where a stanza break needs a separate block, end the block and repeat the singer with a continuation cue:

    SINGER (V.O.)
    ~First stanza

    SINGER (CONT'D)
    ~Second stanza

- Preserve the actual words, letters and punctuation in titles, cards, dialogue and credits, subject to section 4. Fountain does not automatically convert straight quotes or hyphens.

## 8. Cues, Dramatis Personae and cast authority

**Direction of authority: script cues → Dramatis Personae → cast reference.** The transcript's cues determine the DP keys. The DP, plus the closing credits, determines the cast file's merged entries. The cast file is consulted only to identify roles and performers and to spell a role for readability; it never changes a script cue. "Canonical" is used only for the series title and the cast file.

The Dramatis Personae boneyard is a local index of the cues in that episode, not a complete cast list.

- Include every distinct speaking cue, including narrator, voice-over, off-screen voices, group cues and `UNKNOWN`. Include a clearly identified silent role only when it is named in the transcription and needed to understand the scene.
- Exclude generic extras, stunt performers and crew unless they speak or are represented by a cue. Crew and stunt credits belong in the credits boneyard when the broadcast credits them.
- The key is the exact script cue **including** any extension and any bracketed uncertainty (`(V.O.)`, `(O.S.)`, `[NED OR JACK?]`), and each distinct cue string, including group cues, gets its own entry. `(CONT'D)` is a continuation marker and does not get its own entry.
- Key, then episode role, then performer when known: `CHARACTER A: Role description (Performer Name, uncredited)`.
- Preserve legitimate role aliases when one performer plays distinct roles or the episode uses different labels. Explain aliases in a note rather than merging them without evidence.
- Mark a role or performer `uncredited` only when the evidence supports it. An agent may write `performer unverified` when identity is not securely known; a human confirms it against the credits (FH-042). Never guess.
- Do not promote an uncertain role from the series cast file into a verified episode credit. If a cast reference or end credits have resolved a previously uncertain label, update the history so it no longer calls it unresolved.

## 9. Notes, boneyards and history

### 9.1 What lives where

| Item | Location |
|---|---|
| Verification state (one line) | `.fountain` title page, `Status:` |
| Set header, Dramatis Personae, closing credits | `.fountain` boneyards |
| Uncertainty tied to one word or cue | `.fountain` inline markers (section 4.1) |
| Commentary: source variation, a famous line, an edge case | `.fountain` inline `[[TAG]]` |
| Assembly record, review log, emendations, decisions, conflicts, open items | `.history.md` (append-only) |
| Source inventory and provenance of archived files | `archived-originals/online/source-ledger.md` |

The `Status:` line must stay in the script, so that a copy of the file read without its sidecars does not look verified.

### 9.2 Fountain notes

- `[[TAG]]` or `[[TAG: text]]` is an inline editor annotation attached to a specific word or line. Notes are the flex channel: use them for exceptions and edge cases, keep them to one line, and do not use them to carry structure. Do not use a backslash as a continuation marker.
- Tags come from this list, extended only when a new class of case appears: `VARIATION` (another source reads differently, or a form is preserved against house rules), `INSULT` (a famous or oft-quoted line, kept in the corpus as a landmark), `NOTE` (anything else). Tagged notes are greppable by class.
- Fountain does not guarantee that a note is visible in formatted output; the project adapter defines any reader-facing display. Longer explanations go in the history file.
- `/* ... */` is a boneyard, ignored by Fountain-formatted output and discarded by some parsers. Use boneyards only for the set header, the Dramatis Personae and the closing credits. Boneyards may span lines. Label each clearly. The adapter must extract and preserve them before or during parsing; their presence in the file does not imply rendered visibility.
- **Migration:** legacy transcription-notes boneyards are moved into the history file during file-by-file review. Until a file is migrated, an adapter tolerates one.
- Editorial questions about speaker identity are not spoken dialogue. Move them into the cue as a bracketed uncertain speaker (section 7), retain the best-evidence cue, and do not guess.
- Remove source-only editorial prompts from visible action. If they affect a decision, record the decision or open question in the history file.
- Keep a source label marked unresolved only while it is unresolved. Do not infer that two generic speakers in different scenes are the same person without evidence.

### 9.3 The history file

`<basename>.history.md` is an **append-only**, dated log of why the transcription is as it is, and the only sidecar for research and conformance records. Add new entries at the end; never edit or delete an earlier one. Correct an error by adding a later entry that supersedes it. It records reasons and evidence, not which line changed (version control does that).

Entry types: `ASSEMBLY` (first creation, with sources and date), `REVIEW` (a pass and its scopes), `EMENDATION` (original reading, corrected reading, evidence, reason), `DECISION` (a material editorial choice), `CONFLICT` (competing sources, with status and what would resolve it), `OPEN` (an unresolved item), `RESOLVED` (closing an `OPEN` or `CONFLICT`).

The first entry in any file is an `ASSEMBLY` entry carrying the assembly date and the sources used. That date is the "assembled as of" date; it lives here, not in the title page.

### 9.4 Master identity

The first `AUDIO` review records the master consulted: source, aspect ratio, laugh-track state, and whether it is a broadcast, disc or streaming copy. Where a production exists in several masters, one is nominated as the verification master and the choice is recorded. A later pass against a different master is a new `REVIEW` entry, not a correction of the earlier one.

## 10. Title page and file structure

The Fountain title page starts on line 1. Do not put a blank line, comment or boneyard before it. **Put a blank line after the last title-page field.** Use the established project fields and order:

1. `Title:` with the canonical series title, catalogue number and episode title.
2. `Credit:` / `Author:` pairs for writing, additional dialogue when credited, direction, production and music, where verified.
3. `Source:` for the verified production/broadcast credit.
4. `assembled from:` the sources used, as paths and access dates.
5. `verified against:` the master filename and date, or `PENDING`.
6. `Notes:` for the unofficial-transcription notice, `Status:`, the broadcast dating field, and the sidecar reference.
7. `Copyright:` using the wording supported by the source, with `(C)`.

Field keys are lower case except `Title:`, `Credit:`, `Author:`, `Source:`, `Notes:` and `Copyright:`, which are Fountain's own and are capitalized. `Status:`, `assembled from:` and `verified against:` are lower case so they cannot be confused with header keys.

Ordered, repeated `Credit:` / `Author:` pairs are a house-profile convention, not a claim that those contributors are all screenplay authors. The default parser and conformance fixtures must preserve each pair in order; other applications may collapse, reorder or omit them. Nested custom fields under `Notes:` likewise require raw-metadata preservation rather than stock title-page HTML.

**Keep the title page stable.** It must not contain "as of" dates, revision numbers or research caveats; those belong in the history file, so a review does not change the title page.

**Dating.** Do not use Fountain's `Draft date:` for the broadcast date. If a transcription draft date is useful, use `Draft date:`; otherwise omit it. Broadcast dating goes in `Notes:`:

- Where one first transmission is established, use `Original air date: YYYY-MM-DD, HH:MM, CHANNEL`.
- Where there are several showings, or the first is not established, use `Showings:` with one line per verifiable showing, each ending in an evidence status from section 2.2: `BBC One: 2002-04-21 20:55 (BBC programme record; secondary)`. Unverified claims are not listed; they go in the history file.
- For an item that premiered before an audience rather than on television, `Original air date:` may be omitted and the premiere recorded as a `DECISION` in the history file with the transmission history beneath it.

`Status:` uses the form `<state>; <caveat>`, where `<state>` is one of `source-assembled`, `markup-reviewed`, `recording-verified`. `recording-verified` requires `AUDIO` and `CREDITS-SCREEN` in the history file. A pass that covered only some scopes takes the state matching the least of them and names the gap in the caveat, so a partly checked file is never mistaken for a fully checked one.

After the title page, use this order:

1. Set header boneyard: `set`, `file`, `item`, `set version`, `file rev`, `revision date`, `guide`.
2. One-line `=` synopsis.
3. `DRAMATIS PERSONAE` boneyard.
4. The transcription, divided into numbered scene headings.
5. Closing-credits boneyard, if closing credits are transcribed.
6. Any post-credits scene, with its next sequential scene number.

Each title-page field is evidence-bearing. Confirm it against the appropriate source; do not copy a neighbouring episode's metadata. If the source is unavailable or conflicts, record the uncertainty in the history file instead of inventing a definite value.

## 11. Credits and Dramatis Personae evidence

- Transcribe the credits as broadcast, preserving intentional jokes and comic order labels such as `Cast in Order of Disappearance`, or an actor credited as `Himself`.
- **The credits boneyard is a record and is not edited.** Preserve wording, order, comic spellings and apparent errors exactly; normalise only whitespace. Do not correct a misspelt real name in the boneyard. A correction is given in the cast file and recorded as an `EMENDATION`, with the screen reading quoted.
- **Raid the credits** for cross-checking: the credits boneyard is evidence for the Dramatis Personae and the cast file. Work from the credits outward, never back into them.
- Do not add the narrator to closing credits unless the credits show them. A narrator may still appear in the Dramatis Personae.
- Distinguish performer credit, character identification and script cue. They are related but not interchangeable.
- Keep the Dramatis Personae aligned with actual script cues. Review for missing speakers, unused entries, inconsistent punctuation, and entries whose performer is absent or uncertain.

## 12. Variants, unfamiliar forms and audio verification

- Never silently modernize or regularize an unfamiliar or unusual word. Preserve forms such as `metely`, `pomphreys`, `coddlings`, `shilly-shallying`, `captur'd`, `prithee`, `thou` and `cometh` when heard. (These are illustrative; they come from specific episodes, so a ruling about one belongs in that episode's history file.)
- Preserve unresolved markers verbatim until review converts them to section 4.1 forms. Do not convert a candidate word or speaker guess into fact without evidence.
- If another transcript, reference page or lyric database disagrees, log a `CONFLICT` and keep the broadcast reading unless audio or stronger primary evidence proves the transcription wrong.
- Check apparent spelling, grammar and doubled-word slips against the broadcast before changing them. Spoken slips are part of the transcript if performed.
- **Variants of the master.** An item may exist in several cuts or mixes that differ in dialogue, laughter, framing or credits. Nominate one verification master (section 9.4) and record which. Note material differences as `CONFLICT` entries with status `disputed`. A laugh track is not transcribed as dialogue, but its presence or absence is recorded, because it changes the comic timing and can indicate which master a later reader is holding.
- **Where a subtitle track is the only witness**, dialogue cannot exceed `source-assembled` and every doubtful reading takes a `??` marker. A file assembled only from subtitles is never presented as verified.
- For each review pass, state its scope using the tokens in section 3.2, in a `REVIEW` entry in the history file.

## 13. Parser, validation and quality checks

The default reference parser is the MIT-licensed [`salopst/fountain-js`](https://github.com/salopst/fountain-js) downstream fork. Pin an exact tested revision in each consuming application. The project adapter consumes tokens and raw source, extracts labelled boneyards, and produces the site's semantic HTML. The parser's stock HTML is a reference rendering, not the complete project representation.

Validation has three layers. Do not treat one as proving another:

1. Parse and lint the Fountain source with executable conformance fixtures. Raw `.fountain` text cannot be validated by an XML Schema.
2. Optionally validate the parsed document model, catalogue metadata and fixtures with JSON Schema.
3. Optionally validate an FDX export with an XML Schema. FDX is Final Draft XML, not Fountain wrapped in XML, so this validates the exported structure only.

Before closing a review pass, check the rules in Appendix C that are in scope for that pass. In summary:

- Parse and render with the pinned parser and assert expected token types; absence of a crash is not enough.
- Inspect extracted boneyards (set header, Dramatis Personae, credits) separately. A conformance fixture must prove that the adapter extracts each boneyard and preserves `Status:` and the `Notes:` sub-fields.
- Check blank-line boundaries: uppercase action before another action, cue or note; interrupted speeches; lyrics.
- Confirm sequential `.SCENE` numbering, centered text with both markers, valid UTF-8, the whitespace rules, vocative capitalization and spoken-number forms.
- Compare the header, synopsis, sidecar reference and Dramatis Personae with the episode, the series synopsis and the cast reference (Appendix A). Resolve discrepancies or label them unresolved.
- Confirm that no review comments, task instructions or editorial questions have leaked into visible script content.
- Record in the history file what was checked and what remains unchecked. A pass is not finished merely because the markup parses or the FDX export validates; a pass is finished when its `REVIEW` entry states its scopes and its gaps.

## 14. Known limits

- Forced headings and other power-user markers are part of Fountain, but applications differ in rendering and export. Check the target renderer.
- `!`-forced Action, `>`-forced Transitions and centered text are easy to confuse by eye. Use the smallest marker needed and verify its rendering.
- `INT.` / `EXT.` being optional means two files can differ in slug shape without either being wrong. Prefer the prefix; do not enforce it.
- Scene boundaries, speaker identity, performer credits and on-screen captions can remain genuinely uncertain. Preserve that uncertainty rather than polishing it away.
- The guide defines the house standard; it does not certify any episode file as conforming or audio-verified.

## 15. References

- [Fountain syntax](https://fountain.io/syntax/)
- Series-specific references: Appendix A

---

# Appendix A. Series-specific notes

*Supporting. Per-series material, kept here so the main guide stays generic. Add one subsection per series and one for specials. Links are relative to the guide's location.*

## A.1 Series One

- [Series synopsis and transmission-order notes](../S01-The-Black-Adder/series-01-synopsis-completed.md)
- [Series cast reference and its uncertainty policy](../S01-The-Black-Adder/series-01-cast-completed.md)

**Known ordering trap.** The file numbers for *Born to Be King* and *The Queen of Spain's Beard* follow the established episode/catalogue order, while the original transmission sequence is reported as different. The series synopsis follows the swapped transmission order; the cast reference and common databases use catalogue order. [Blackadder Hall](https://www.blackadderhall.com/series/the-black-adder.html) and [British Comedy Guide](https://www.comedy.co.uk/tv/blackadder/episodes/1/2/) report that *The Queen of Spain's Beard* was broadcast second, on 1983-06-22, and *Born to Be King* fourth, on 1983-07-06. These are strong secondary sources; the BBC Programme Index / archived Radio Times listing and any evidence of a schedule change have not yet been checked for this project. Match episodes by title, check the date against broadcast evidence, and never derive one from the other. The current title-page `Notes` for these two files conflict with the synopsis and the reported first-shown dates; resolve that during the file-by-file review.

| Title | Catalogue number | Reported transmission date | Evidence status |
|---|---|---|---|
| The Queen of Spain's Beard | (editor to supply) | 1983-06-22 | secondary |
| Born to Be King | (editor to supply) | 1983-07-06 | secondary |

# Appendix B. Glossary

*Supporting.*

- **Catalogue number:** the repository's established episode identifier (`SxxEyy`, or `special-NN`). Not proof of broadcast order.
- **File number:** the file's position in the set manifest.
- **Set manifest:** the project's list of all files in the set, giving each file's sequence and the total `M`. *(Location to be stated; Appendix D.)*
- **Script cue:** the exact uppercase speaker line used in the `.fountain` file, including extensions and any bracketed uncertainty.
- **Source ledger:** `archived-originals/online/source-ledger.md`, the inventory of archived source files, with provenance and retrieval date.
- **Boneyard:** a `/* ... */` block, ignored by Fountain output; used here only for the set header, Dramatis Personae and closing credits.
- **Verification master:** the single nominated recording against which an item is checked (section 9.4).
- **`Doom`; `Edwin`, `Enid`, `Egbert`, `Edna`:** production oddities to be preserved where the episode supports them. *(Editor to add a one-line explanation of each so agents have the context.)*

# Appendix C. Rule checklist

*Derived from the normative sections; advisory where it exceeds them. Types: **L** = lintable by script; **A** = an agent can check, a human confirms; **H** = human only; **P** = proposal, advisory, not enforced until formalised. Reports cite the ID and line (for example `FH-015 failed at line 212`).*

| ID | Rule | Type |
|---|---|---|
| FH-001 | File is valid UTF-8. | L |
| FH-002 | No curly quotes, non-breaking spaces, en/em dashes or single-character ellipsis in script text. | L |
| FH-003 | Spaced hyphen ` - ` is used for interruptions; no `--`. | L |
| FH-004 | Diacritics and source-language punctuation are preserved. | A |
| FH-005 | No trailing whitespace on any line. | L |
| FH-006 | File ends with exactly one newline. | L |
| FH-007 | Indent is two spaces; no tab characters. | L |
| FH-008 | `(C)` is used, not `©`. | L |
| FH-010 | Title page starts on line 1. | L |
| FH-011 | Title-page fields are present and in the section 10 order. | L |
| FH-012 | `Draft date:` is not used for the broadcast date. | A |
| FH-013 | Set header, synopsis, Dramatis Personae, body and credits appear in the section 10 order. | L |
| FH-014 | Every boneyard is labelled and closed; boneyards are used only for the set header, DP and credits. | L |
| FH-015 | `.SCENE N` numbering is sequential from 1, and each heading has a blank line before and after. | L |
| FH-016 | `INT.`/`EXT.` is used wherever the location is clearly interior or exterior. | A |
| FH-017 | No act headings unless broadcast. | A |
| FH-018 | Centered text has both `>` and `<` and no trailing space after `<`; a forced Transition has no closing `<`. | L |
| FH-019 | A blank line follows the last title-page field. | L |
| FH-020 | Cues are uppercase, on their own line, with no colon. | L |
| FH-021 | Dialogue starts on the line after its cue. | L |
| FH-022 | A standalone uppercase action line is followed by a blank line before a standalone note. | L |
| FH-023 | Lyric lines begin with `~`; no lone `~`. | L |
| FH-024 | No two-space blank lines. | P |
| FH-025 | Parentheticals are on their own line. | L |
| FH-026 | Simultaneous speech uses one combined cue. | A |
| FH-027 | Uppercase versus sentence-case action follows section 7. | A |
| FH-028 | Forced Transitions are used only for broadcast-marked cuts and wipes. | P |
| FH-030 | Vocatives are capitalized and generic uses are lower case. | A |
| FH-031 | Spoken numbers, years and currency are words. | A |
| FH-032 | No review comments, task instructions or editorial questions in visible script. | A |
| FH-033 | No unresolved editorial questions in dialogue; doubtful speakers use a bracketed cue. | L |
| FH-034 | Uncertainty markers use the section 4.1 forms. | L |
| FH-035 | Inline notes use a tag from the section 9.2 list and stay on one line. | L |
| FH-040 | Every distinct speaking cue has a DP entry; every DP entry is used or explained. | L |
| FH-041 | DP keys match script cue spelling, extensions and brackets exactly. | L |
| FH-042 | `uncredited` or `performer unverified` is stated only with supporting evidence. | A |
| FH-043 | Closing credits match the screen. | H |
| FH-044 | The cast file is the merged composite of DP and credits. | A |
| FH-045 | The credits boneyard is verbatim; no corrections in it. | A |
| FH-050 | Every review pass has a `REVIEW` entry in the history file using only the section 3.2 tokens. | L |
| FH-051 | No `AUDIO` or `CREDITS-SCREEN` token on an agent-only pass. | L |
| FH-052 | Every material change has an `EMENDATION` entry. | A |
| FH-053 | Source conflicts have a `CONFLICT` entry with an evidence status. | A |
| FH-054 | Original broadcast date is confirmed against primary schedule evidence. | H |
| FH-055 | Title-page metadata was not copied from a neighbouring episode. | A |
| FH-056 | The pinned adapter extracts each boneyard (conformance fixture). | L |
| FH-057 | Title page contains no "as of" dates, revision numbers or research caveats. | A |
| FH-058 | `Status:` uses a permitted state; `recording-verified` has `AUDIO` and `CREDITS-SCREEN` in the history file. | L |
| FH-060 | Every file referenced from the title page exists. | L |
| FH-061 | The latest history entry's `file rev` equals the header's `file rev`. | L |
| FH-062 | The history file is append-only (earlier entries unchanged since the previous commit). | L |
| FH-063 | `Status:` and the `Notes:` sub-fields survive adapter parsing (conformance fixture). | L |
| FH-064 | `set version` is `MAJOR.MINOR`; `file rev` is `rN`. | L |
| FH-065 | Title page carries `assembled from:` and `verified against:`. | L |
| FH-066 | The history file opens with an `ASSEMBLY` entry. | L |
| FH-067 | An `AUDIO` review records the master identity. | A |

# Appendix D. Open decisions for the editor

*Supporting. Items resolved in 2.4 are struck through and kept as a record.*

1. ~~Confirm the PROPOSAL items: `interview-NN-` naming; `SET VERSION`/`FILE REV` formats; banning two-space blank lines; forced Transitions only for structural cues; the DP key including extensions.~~ Resolved: naming and version formats adopted as rules; two-space blank lines and transition limits kept advisory; extensions are part of the DP key.
2. Rename existing `-cast.md` and `-synopsis.md` files to `.cast.md` and `.synopsis.md`, or keep the legacy names.
3. ~~Keep `.notes.md` and `.history.md` as two files, or merge them into one with two sections.~~ Resolved: merged into `.history.md`, with `OPEN`/`RESOLVED` entries. A log/record of recensions and conformance checks, revision bumps. An ancillary to git history.
4. transcript-manifest.md is based on (not definitely derived from) the sequenced totality of `.mkv` files. Each series has 6 (so s03e04 is 15/24) for a total of 24. there are 5 specials, n interviews. We're not concerned with interviews in this guide.
5. Explain `Doom` and the `Edwin/Enid/Egbert/Edna` names in the glossary.
6. ~~Decide whether recordings (`.mkv`) belong in the repository.~~ Resolved: optional local working file; derivative evidence primary once corroborated; identity logged.
7. Supply catalogue numbers for the Appendix A table, and add appendices for other series and specials.
8. Consideration to be made with the side project in `html` and the charater md files but the direction of info travel is transcript --> whatever else, NEVER the other way around. `html` is expected to move astro framework and be ingerated into https://yearl.uk project files at ~/Projects/nebulous-nadir/

# Appendix E. Templates

*Supporting. Illustrative; the normative rules are in sections 1-14.*

## E.1 Title page

    Title: SERIES TITLE
        SxxEyy - Episode Title
    Credit: written by
    Author: Writer One and Writer Two
    Credit: directed by
    Author: Director Name
    Credit: produced by
    Author: Producer Name
    Credit: music by
    Author: Composer Name
    Source: Verified production/broadcast credit
    assembled from: archived-originals/online/source-file.srt (retrieved 2026-12-05); blackadderhall.com (Wayback, 2009-05-05)
    verified against: PENDING
    Notes:
        UNOFFICIAL TRANSCRIPTION
        Status: source-assembled; not recording-verified (no local recording present)
        Original air date: YYYY-MM-DD, HH:MM, CHANNEL
        History: sxxeyy-episode-title.history.md
        Source ledger: archived-originals/online/source-ledger.md
    Copyright: Wording supported by the source

For a multi-showing special, replace the `Original air date:` line with:

        Showings:
            BBC One: 2002-04-21 20:55 (BBC programme record; secondary)

## E.2 Set-header boneyard

    /*
    SET HEADER
    set: Set name
    file: N of M
    item: SxxEyy
    set version: 2.4
    file rev: r1
    revision date: 2026-12-05
    guide: path/to/fountain-house-style-v2.4.md
    */

## E.3 Dramatis Personae boneyard

    /*
    DRAMATIS PERSONAE
    CHARACTER A: Role description (Performer Name)
    CHARACTER B (V.O.): Role description (Performer Name, uncredited)
    CHARACTER A AND CHARACTER B: group cue, both speaking together
    [NED OR JACK?]: Role description (performer unverified)
    UNKNOWN: Voice from the passage (performer unverified)
    */

## E.4 Closing-credits boneyard

Verbatim as broadcast. Do not correct spellings here.

    /*
    CLOSING CREDITS (as broadcast)
    Cast in Order of Whatever The Episode Says
    Performer Name ........ Role as credited

    Production
    Credit label: Name
    */

## E.5 Body skeleton

    .SCENE 1 - INT. LOCATION - TIME

    CONCISE UPPERCASE CUE ABOUT WHAT IS SEEN.

    CHARACTER A
    (quietly)
    Spoken words exactly as performed.

    A descriptive action sentence in sentence case, where it is not a converted stage direction.

    CHARACTER A
    Resumed speech under a new cue after the action.

    CHARACTER A AND CHARACTER B
    Simultaneous words.

    SINGER (V.O.)
    ~Lyric line one
    ~Lyric line two

    SINGER (CONT'D)
    ~Second stanza begins here

    > TWELVE MONTHS LATER. <

    .SCENE 2 - INT. OTHER LOCATION

| Wrong | Right | Why |
|---|---|---|
| `.SCENE 3 - HALL - DAY` | `.SCENE 3 - INT. HALL - DAY` | Prefix preferred where it applies |
| `CHARACTER A: Hello.` | `CHARACTER A`, then `Hello.` on the next line | No colon |
| A lone `~` between stanzas | Close the block, repeat the singer with `(CONT'D)` | A lone `~` is not portable |
| `OPENING TITLES` immediately followed by `[[NOTE]]` | Blank line between them | The parser reads the uppercase line as a cue |
| `> TWELVE MONTHS LATER.` | `> TWELVE MONTHS LATER. <` | Centered text needs both markers |
| `>CUT TO:` with a closing `<` | `>CUT TO:` | A transition takes no closing marker |
| `[NED OR JACK]` in dialogue | `[NED OR JACK?]` in the cue position | A speaker question is a cue, not speech |
| `£10` in dialogue | `ten pounds` | Currency as words |
| `© 1999` | `(C) 1999` | House punctuation |

## E.6 History file

    # History - SxxEyy Episode Title

    Append-only. Add new entries at the end. Never edit or delete an earlier entry;
    correct an error with a later entry that supersedes it.

    ### 2026-12-05 | r1 | ASSEMBLY | agent
    - Sources: archived-originals/online/source-file.srt; fan transcript; episode database
    - Not checked: AUDIO, CREDITS-SCREEN, BROADCAST-DATE
    - Master: none

    ### 2026-12-05 | r1 | REVIEW | agent
    - Scope: MARKUP
    - Not checked: AUDIO, CREDITS-SCREEN, BROADCAST-DATE
    - Result: parse and lint passed; two blank-line boundary fixes (scenes 3, 7)

    ### 2026-12-05 | r1 | DECISION | human
    - Kept `form` as performed. Subtitles read `standard form`.
    - Reason: deliberate marker of the character (guide section 1).

    ### 2026-12-05 | r1 | OPEN | agent
    - Scene 4, `(word??)`: unverified; check against audio.

    ### 2026-12-06 | r2 | EMENDATION | human
    - Original: `A` / Corrected: `B`
    - Evidence: audio at 00:12:34, Sky master
    - Reason: transcription error

    ### 2026-12-06 | r2 | CONFLICT | agent
    - Scene 4: ASR reads `Y`, subtitles read `X`; status: unverified
    - Would resolve: audio check

    ### 2026-12-06 | r2 | RESOLVED | human
    - Closes the `OPEN` of 2026-12-05. Audio at 00:12:31 confirms `Z`.

---

# Changelog

**2.4 (2026-12-05).**
- Corrected: version footer, damaged directory tree, empty bullet, typos, centered-text wording.
- Added: precedence ladder; agent/human split; review-scope tokens; per-series appendix; glossary; rule IDs.
- Resolved contradictions: lexical versus orthographic rules; vocative capitalization; uppercase-action test; cue/DP/cast authority.
- Moved transcription and editing history out of boneyards into `.history.md`; added the stable title page, `Status:` and `Showings:` fields, and cross-file rules.
- Rewrote the phonetic principle in section 1.
- Second revision, same day: `INT.`/`EXT.` made preferred rather than required; header keys lowercased; `Status:` made the single verification field; `assembled from:` and `verified against:` promoted to fields with dates in the history file; ISO dates enforced; whitespace, `(C)` and final-newline rules added; `??` marker grammar and bracketed uncertain-speaker cues formalised; `[[TAG]]` note classes defined; cards centered and transitions restricted to cuts and wipes; credits boneyard sealed as evidence and marked for raiding; `.notes.md` merged into `.history.md` with `OPEN`/`RESOLVED`; appendices marked supporting; "complete" replaced by closing a pass; master-variant and subtitle-only rules added.
