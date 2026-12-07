# Fan-Site Benchmarks & Composable Astro Quiz Architecture

Date: 4 December 2026
Status: design reference for `apps/blackadder`
Read with: `docs/2026-12-02-astro-integration-assessment.md`, `docs/site-architecture.md`

## 1. Diagnosis of the provisional quiz pages (`html/quiz/`)

The static prototype currently carries three competing visual systems:

- **Main site (`html/styles/site.css`):** `Playfair Display` + `Inter`, rounded cards, series/era colour accents (`medieval`, `elizabethan`, `regency`, `ww1`, `specials`).
- **Simple quiz hub/player (`html/quiz/index.html`, `quiz.html`, `html/styles/quiz.css`):** 36-line card grid with emoji headings and solid accent buttons.
- **Interactive Inquisition (`html/quiz/interactive-quiz.html`, `html/styles/interactive-quiz.css`):** a 1,057-line standalone "broadsheet" tool importing three separate Google Fonts (`Bitter`, `Source Serif 4`, `Source Sans 3`), double-rule mastheads, sharp corners (`--rounded: 0`), and `.page-grid`, patched at line 96 with an override block to approximate `site.css`.

Additional drift in the prototype:
- Top navigation links vary across pages (`Images` and `Quiz hub` appear inconsistently).
- Era identifiers diverge (`data-era="s1".."s4"` in `interactive-quiz.html` vs. `data-era="medieval".."specials"` in `characters.html` and `site.css`).
- Two separate quiz engines (`quiz-engine.js` + `interactive-quiz.js`) duplicate question-runner logic.

Treat `html/quiz/` as provisional; do not port the duplicated CSS or dual engines into Astro.

---

## 2. The Blackadder web landscape

Existing resources in the Blackadder space:

| Site | Strength | Gap |
|---|---|---|
| **Blackadder Hall** (`blackadderhall.com`, est. 1997) | Long-running fan archive: episode guides, production history, press clippings, library curiosities | Not a structured transcript archive |
| **Blackadder Quotes** (`blackadderquotes.com`) | High-visibility quote lists and flat HTML scripts | Ad-heavy, unverified against aired recordings |
| **All Blackadder Scripts** (`allblackadderscripts.blogspot.com`, 2012) | Historical Blogspot dump that seeded many web copies | Unmaintained raw text |
| **Springfield! Springfield! / SubsLikeScript** | Broad TV script coverage | Raw subtitle dumps without speaker cues, stage directions, or provenance |
| **British Comedy Guide / Fandom Wiki / Wikipedia / `r/blackadder`** | Broadcast metadata, cast lists, community discussion | Fragmented; Fandom carries heavy ad bloat |

**White space for `blackadder.yearl.uk`:** a fast, ad-free, recording-verified, semantically parsed (Fountain AST) archive with cross-linked character profiles, variant notes, and quizzes wired directly back into the scripts.

---

## 3. Patterns to borrow from benchmark TV/comedy fan sites

- **The Simpsons Archive (`snpp.com`) — predictable anatomy:** every episode follows a consistent "capsule" layout (synopsis, cast, transcript, notes, variants) so readers never re-learn page structure.
- **British Comedy Guide (`comedy.co.uk`) — relational cross-linking:** every entity links to every related entity. For quizzes, every answer explanation should deep-link straight to the relevant episode scene anchor and character profile, turning quizzes into an entry point into the transcripts rather than a dead-end minigame.
- **Ganymede & Titan (*Red Dwarf*) — tone-matched editorial restraint:** show-authentic wit in the copy inside disciplined publication typography. Keep the *Inquisition* voice ("Certified by the Melchett & Darling Board of Cunning", rank ladder, career ledger), drop the mismatched emojis and separate broadsheet CSS.
- **Frinkiac (*The Simpsons*) — speed and native micro-tools:** minimal JavaScript and interactive utilities that feel native to the archive rather than bolted-on widgets.

---

## 4. Composable Astro architecture for quizzes and shared UI

### 4.1 Single design-token layer

Keep one global `src/styles/tokens.css` imported by `BaseLayout.astro`:
- Palette, light/dark theme tokens, typography (`Playfair Display` + `Inter`), radii, spacing, and canonical era accents (`medieval`, `elizabethan`, `regency`, `ww1`, `specials`).
- Feature pages and islands (including quizzes) consume only these tokens — never define a local `:root` palette or load additional font families.

### 4.2 Shared layout and chrome fragments

```text
src/
  layouts/
    BaseLayout.astro          # <html>, <head>, tokens.css, SiteHeader, <slot />, SiteFooter
  components/
    SiteHeader.astro          # single source of truth for top nav
    SiteFooter.astro
    PageHeader.astro          # shared hero/masthead slot
    EraFilterBar.astro        # shared era chips used by BOTH /characters/ and /quiz/
    quiz/
      QuizLedger.astro        # static shell for career stats (hydrated via island/store)
      QuizRunner.ts           # thin client island / <blackadder-quiz> Web Component
```

Unifying `EraFilterBar.astro` guarantees identical era keys (`medieval`, `elizabethan`, `regency`, `ww1`, `specials`) and styling across characters, episodes, and quizzes.

### 4.3 One Zod-validated `quizzes` Content Collection

Collapse the two provisional quiz systems (`html/quiz/data/*.json` and the inline pool in `interactive-quiz.js`) into one Astro Content Collection in `src/content.config.ts`:

```ts
// Conceptual schema for src/content.config.ts
z.object({
  id: z.string(),
  era: z.enum(["medieval", "elizabethan", "regency", "ww1", "specials"]),
  topic: z.enum(["characters", "quotes", "world-trivia"]),
  prompt: z.string(),
  options: z.array(z.string()).min(2),
  answerIndex: z.number().int().nonnegative(),
  explanation: z.string(),
  sourceRef: z.object({
    episodeId: z.string().optional(),     // e.g. "s03e04", validated against transcripts
    scene: z.number().int().optional(),   // anchor to #scene-N
    characterSlug: z.string().optional(), // validated against characters collection
  }).optional(),
})
```

Build-time validation ensures every `episodeId` and `characterSlug` resolves cleanly, and lets explanations render automatic `"Read the scene ->"` and character profile links.

### 4.4 Thin interactive island

- Render the quiz page shell, masthead, rules, and static SEO content as zero-JS `.astro` fragments.
- Pass the filtered/validated question pool as props into a single lightweight island (`client:visible`, or a vanilla TypeScript custom element `<blackadder-quiz>` with zero framework runtime) that handles question stepping, era/topic filtering, `localStorage` career ledger, and rank calculation.
- Keep the *Inquisition* persona and features (era filter, topic filter, career ledger, rank ladder), retiring the duplicate basic `quiz.html` player once the unified island is live.
