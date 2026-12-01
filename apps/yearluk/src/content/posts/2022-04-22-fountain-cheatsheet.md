---
title: "Fountain screenplay cheatsheet"
author: yearluk
pubDatetime: 2022-04-22T00:00:00Z
description: "A practical guide to Fountain screenplay syntax, with an Emacs setup using Fountain Mode."
tags: [writing, screenwriting, Fountain, Emacs, editors]
---

Fountain is a plain-text format for screenplays. You write ordinary text with a few simple markers; a Fountain-aware app works out which lines are scene headings, character cues, dialogue, and so on. The source stays readable even before you format or export it.

This guide covers the syntax I use most, including conventions visible in a sample Blackadder transcript and a straightforward Emacs setup. The [Fountain syntax reference](https://fountain.io/syntax/) is the full specification and has more examples.

## A minimal script

Leave a blank line between script elements. A basic scene can be written like this:

```fountain
Title: The Long Way Home
Author: A. Writer
Draft date: 22 November 2026

INT. KITCHEN - NIGHT

MARA
You said this would be quick.

JON
(checking the clock)
It was quick. The clock is just fast.
```

The title page is optional. Its fields use `Key: value` lines; common keys include `Title`, `Credit`, `Author`, `Source`, `Draft date`, and `Contact`. It ends at the first blank line before the screenplay starts. Indented continuation lines can hold multi-line values.

## Scene headings and action

A line beginning with a recognized prefix such as `INT.` or `EXT.` is automatically read as a scene heading when separated from surrounding text by blank lines:

```fountain
EXT. RAILWAY PLATFORM - DAWN

The last train pulls away. Mara watches the empty track.
```

Prefix any heading with a period to force it to be a scene heading, even when it does not begin with `INT.` or `EXT.`:

```fountain
.MEMORY OF THE SEA
```

Action is ordinary text. Keep it in present tense and describe only what the audience can see or hear. Separate paragraphs with blank lines. Fountain preserves line breaks, so avoid wrapping a sentence onto separate source lines unless you want that break reflected in the output.

## Characters, dialogue, and parentheticals

An uppercase line followed by dialogue is usually recognized as a character cue. The dialogue follows on the next line. Put a short delivery or action direction in parentheses:

```fountain
MARA
(quietly)
The lights are still on.
```

For simultaneous dialogue, put a caret after the second character cue:

```fountain
MARA
We should go.

JON ^
We should stay.
```

Use parentheticals sparingly; they belong between a character cue and that character’s dialogue.

## Transitions and centered text

An uppercase line ending in `TO:` is recognized as a transition:

```fountain
CUT TO:
```

Start a line with `>` to force it to be a transition. To center text, wrap it in `>` and `<`:

```fountain
> THE END <
```

The two uses look similar, but centered text has a closing `<`.

## Emphasis and lyrics

Use asterisks for italics and bold, and underscores for underlining:

```fountain
She finds the *unsigned* letter.
The warning is **urgent**.
The name is _underlined_.
```

You can combine emphasis, for example `***bold italics***`. Emphasis does not continue across a line break. To show a lyric, start each lyric line with `~`:

```fountain
~Keep the kettle singing
~Till the morning light
```

## Notes, sections, and page breaks

Double square brackets make a note. Notes are useful for production comments or links; Fountain-aware apps generally keep them out of formatted screenplay output:

```fountain
The band starts to play.[[Choose a period-appropriate tune.]]
```

Wrap text in `/*` and `*/` to make a boneyard: material ignored in formatted output. A boneyard can span lines, so it is useful for alternate scenes, research notes, or transcription metadata. My sample transcript uses one for the cast list and file notes.

Start a line with `#` to add a Section, or with `=` to add a one-line Synopsis. Sections and synopses help organize a draft, but do not appear as screenplay text in the formatted output:

```fountain
# Act One
= Mara discovers the letter.
```

A line containing three or more equals signs by itself makes a page break:

```fountain
===
```

This is handy for deliberate breaks such as television act divisions. Not every screenwriting app displays every optional marker the same way, so check the export from your chosen app.

## A few practical rules

- Separate elements with blank lines. That gives Fountain its strongest clues about where one element ends and another begins.
- When automatic recognition guesses wrong, use a forcing marker: `.` for a scene heading, `>` for a transition, or `!` to force an uppercase-looking line to remain action.
- Fountain preserves the punctuation you type. It does not automatically turn straight quotes into curly quotes or three hyphens into an em dash.
- Leading spaces are not a reliable way to indicate dialogue or transitions; formatting is inferred from the text. Use the syntax markers instead.
- Keep a plain-text `.fountain` source file. It is portable, easy to diff, and not tied to a particular screenwriting application.

## Configure Emacs for Fountain

[Fountain Mode](https://fountain-mode.org/) adds screenplay-aware editing to Emacs: syntax highlighting, navigation, outlining, and export tools. Install the stable package from MELPA-stable by adding `https://stable.melpa.org/packages/` to `package-archives`, then run `M-x list-packages`, find `fountain-mode`, and install it. The [Fountain Mode installation guide](https://fountain-mode.org/Installation.html) walks through those steps.

If your Emacs setup does not automatically select Fountain Mode for `.fountain` files, add this to your Emacs init file (`~/.emacs.d/init.el` or `~/.config/emacs/init.el`):

```emacs-lisp
(add-to-list 'auto-mode-alist '("\\.fountain\\'" . fountain-mode))
(add-hook 'fountain-mode-hook #'fountain-completion-update)
```

The hook refreshes Fountain Mode’s scene and character completion candidates whenever you open a script. After restarting Emacs or evaluating those forms, open a `.fountain` file. The mode line should show `Fountain`. You can also select it for the current buffer with `M-x fountain-mode`. Refresh completion candidates manually with `C-c C-x a` if you add new scene headings or character names while the buffer is open.

Fountain Mode has more features than basic highlighting. Its manual covers [navigation](https://fountain-mode.org/Navigation.html), [outlining](https://fountain-mode.org/Outlining.html), [autocompletion](https://fountain-mode.org/Autocompletion.html), and [exporting](https://fountain-mode.org/Exporting.html). Check the manual for the key bindings in your installed version; they can also be inspected with `C-h m` while in a Fountain buffer.

## References

- [Fountain syntax](https://fountain.io/syntax/)
- [Fountain Mode manual](https://fountain-mode.org/)
- [Fountain Mode installation](https://fountain-mode.org/Installation.html)
