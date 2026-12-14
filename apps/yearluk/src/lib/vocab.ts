// apps/yearluk/src/lib/vocab.ts
// Pure logic for the Mounce Greek vocab trainer at /vocab/.
//
// Tracking is a small Leitner system: each card sits in a box 0-5.
// A correct answer promotes it one box, a wrong one drops it to box 0.
// "Known" is box >= KNOWN_BOX, so a word has to be got right several
// times without a miss in between before it counts as known.

import rawCards from "../data/mounce-cards.json";

export interface VocabCard {
  strongs: number;
  /** Card number, zero-padded: "01".."1000". Unique across the deck. */
  mounce: string;
  frequency: number;
  lexeme: string;
  /** Genitive ending, or "--" when not applicable. */
  gen: string;
  /** Article, or "--" when not applicable. */
  art: string;
  /** Part-of-speech code from the source data, e.g. "verb", "s2m". */
  pos: string;
  gloss_en: string;
}

export const CARDS = rawCards as VocabCard[];

/** Card numbers are the stable id for progress (lexemes could be edited). */
export const cardId = (card: VocabCard): string => card.mounce;

export const MAX_BOX = 5;
export const KNOWN_BOX = 3;

export interface CardProgress {
  box: number;
  seen: number;
  correct: number;
  wrong: number;
  /** Epoch ms of the last answer, or null if never seen. */
  lastSeen: number | null;
  lastCorrect: boolean | null;
}

export type ProgressMap = Record<string, CardProgress>;

export type CardStatus = "unseen" | "learning" | "known";

export const statusOf = (p: CardProgress | undefined): CardStatus => {
  if (!p || p.seen === 0) return "unseen";
  return p.box >= KNOWN_BOX ? "known" : "learning";
};

export const emptyProgress = (): CardProgress => ({
  box: 0,
  seen: 0,
  correct: 0,
  wrong: 0,
  lastSeen: null,
  lastCorrect: null,
});

/** Record one answer. Returns a new entry; the input map is not mutated. */
export function recordResult(
  progress: ProgressMap,
  id: string,
  correct: boolean,
  now: number = Date.now()
): ProgressMap {
  const prev = progress[id] ?? emptyProgress();
  const next: CardProgress = {
    box: correct ? Math.min(MAX_BOX, prev.box + 1) : 0,
    seen: prev.seen + 1,
    correct: prev.correct + (correct ? 1 : 0),
    wrong: prev.wrong + (correct ? 0 : 1),
    lastSeen: now,
    lastCorrect: correct,
  };
  return { ...progress, [id]: next };
}

export interface VocabSummary {
  total: number;
  unseen: number;
  learning: number;
  known: number;
  answers: number;
  correctAnswers: number;
  /** 0-1, or null before anything has been answered. */
  accuracy: number | null;
}

export function summarize(
  cards: readonly VocabCard[],
  progress: ProgressMap
): VocabSummary {
  let unseen = 0;
  let learning = 0;
  let known = 0;
  let answers = 0;
  let correctAnswers = 0;
  for (const card of cards) {
    const p = progress[cardId(card)];
    const status = statusOf(p);
    if (status === "unseen") unseen++;
    else if (status === "known") known++;
    else learning++;
    if (p) {
      answers += p.seen;
      correctAnswers += p.correct;
    }
  }
  return {
    total: cards.length,
    unseen,
    learning,
    known,
    answers,
    correctAnswers,
    accuracy: answers > 0 ? correctAnswers / answers : null,
  };
}

/** The deck is published in blocks of 100 cards; mirror that here. */
export const BLOCK_SIZE = 100;

export interface CardBlock {
  label: string;
  from: number;
  to: number;
}

export const cardBlocks = (total = CARDS.length): CardBlock[] => {
  const blocks: CardBlock[] = [];
  for (let from = 1; from <= total; from += BLOCK_SIZE) {
    blocks.push({
      label: `Cards ${from}–${Math.min(from + BLOCK_SIZE - 1, total)}`,
      from,
      to: Math.min(from + BLOCK_SIZE - 1, total),
    });
  }
  return blocks;
};

export const inBlock = (card: VocabCard, block: CardBlock | null): boolean => {
  if (!block) return true;
  const n = Number.parseInt(card.mounce, 10);
  return n >= block.from && n <= block.to;
};

export type PoolFilter = "mix" | CardStatus;

/** Sampling weight: unseen and freshly-missed cards come up more often. */
const weightFor = (p: CardProgress | undefined): number => {
  if (!p || p.seen === 0) return 3;
  return [5, 4, 3, 2, 1, 0.5][Math.min(p.box, MAX_BOX)] ?? 1;
};

export interface PickOptions {
  count: number;
  filter?: PoolFilter;
  block?: CardBlock | null;
  rng?: () => number;
}

/**
 * Pick a session's cards. "mix" draws from the whole block weighted by
 * need; a specific status restricts the pool to matching cards.
 * Weighted sampling without replacement (Efraimidis-Spirakis keys),
 * so low-box cards are favoured but nothing is ever guaranteed a slot.
 */
export function pickSessionCards(
  cards: readonly VocabCard[],
  progress: ProgressMap,
  { count, filter = "mix", block = null, rng = Math.random }: PickOptions
): VocabCard[] {
  const pool = cards.filter(card => {
    if (!inBlock(card, block)) return false;
    if (filter === "mix") return true;
    return statusOf(progress[cardId(card)]) === filter;
  });
  if (count >= pool.length) return shuffle([...pool], rng);
  return pool
    .map(card => {
      const w = weightFor(progress[cardId(card)]);
      return { card, key: rng() ** (1 / w) };
    })
    .sort((a, b) => b.key - a.key)
    .slice(0, count)
    .map(({ card }) => card);
}

export function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/**
 * Four answer options for `card`. Distractors prefer cards with the same
 * part of speech (harder and more plausible), and never repeat the
 * answer's lexeme or gloss, so a question can only have one right answer.
 */
export function makeOptions(
  card: VocabCard,
  pool: readonly VocabCard[],
  rng: () => number = Math.random,
  count = 4
): VocabCard[] {
  const seenLexemes = new Set([card.lexeme]);
  const seenGlosses = new Set([card.gloss_en]);
  const take = (
    candidates: readonly VocabCard[],
    want: number,
    into: VocabCard[]
  ) => {
    for (const c of shuffle(candidates, rng)) {
      if (into.length >= want) break;
      if (seenLexemes.has(c.lexeme) || seenGlosses.has(c.gloss_en)) continue;
      seenLexemes.add(c.lexeme);
      seenGlosses.add(c.gloss_en);
      into.push(c);
    }
  };
  const options = [card];
  take(
    pool.filter(c => c !== card && c.pos === card.pos),
    count,
    options
  );
  take(
    pool.filter(c => c !== card),
    count,
    options
  );
  return shuffle(options, rng);
}

const isFiniteNumber = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);

/**
 * Validate progress parsed from storage or an imported file. Anything
 * malformed is dropped rather than trusted; unknown card ids are kept
 * (the deck could grow) but only well-formed entries survive.
 */
export function parseProgress(raw: unknown): ProgressMap {
  if (!raw || typeof raw !== "object") return {};
  const stored = (raw as { cards?: unknown }).cards ?? (raw as ProgressMap);
  if (!stored || typeof stored !== "object") return {};
  const out: ProgressMap = {};
  for (const [id, value] of Object.entries(stored as Record<string, unknown>)) {
    if (!value || typeof value !== "object") continue;
    const p = value as Partial<CardProgress>;
    if (!isFiniteNumber(p.box) || !isFiniteNumber(p.seen)) continue;
    out[id] = {
      box: Math.max(0, Math.min(MAX_BOX, Math.round(p.box))),
      seen: Math.max(0, Math.round(p.seen)),
      correct: isFiniteNumber(p.correct)
        ? Math.max(0, Math.round(p.correct))
        : 0,
      wrong: isFiniteNumber(p.wrong) ? Math.max(0, Math.round(p.wrong)) : 0,
      lastSeen: isFiniteNumber(p.lastSeen) ? p.lastSeen : null,
      lastCorrect:
        p.lastCorrect === true || p.lastCorrect === false
          ? p.lastCorrect
          : null,
    };
  }
  return out;
}

/** Human-readable detail line for a card, e.g. "ὁ ἄγγελος, -ου · noun · freq 175". */
export function cardDetail(card: VocabCard): string {
  const parts: string[] = [];
  if (card.art && card.art !== "--")
    parts.push(
      card.gen && card.gen !== "--" ? `${card.art} ${card.lexeme}` : card.art
    );
  if (card.gen && card.gen !== "--") parts.push(`gen. -${card.gen}`);
  parts.push(card.pos);
  parts.push(`Strong's ${card.strongs}`);
  parts.push(`freq ${card.frequency}`);
  return parts.join(" · ");
}
