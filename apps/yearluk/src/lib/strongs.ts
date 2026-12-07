// apps/yearluk/src/lib/strongs.ts
// 2026-11-26T08:59:57
import greek from "../data/strongs-greek.json";
import hebrew from "../data/strongs-hebrew.json";
import latin from "../data/strongs-latin.json";

type RawWord = {
  id: string;
  lemma: string;
  gloss: string;
  pos: string;
  lang?: string;
};

export type Word = RawWord & {
  lang: string;
  script: "greek" | "hebrew" | "latin";
  dir: "ltr" | "rtl";
  display: string; // what actually gets rendered
};

// One row per Strong's prefix. Add C (Coptic), S (Syriac) etc. here.
const SCRIPTS = {
  G: {
    lang: "grc",
    script: "greek",
    dir: "ltr",
    re: /^[\p{Script=Greek}\p{M}]+$/u,
  },
  H: {
    lang: "hbo",
    script: "hebrew",
    dir: "rtl",
    re: /^[\p{Script=Hebrew}\p{M}]+$/u,
  },
  // BCP 47 prefers the 2-letter tag 'la' over ISO 639-2 'lat'
  L: {
    lang: "la",
    script: "latin",
    dir: "ltr",
    re: /^[\p{Script=Latin}\p{M}\d\s,.()'’-]+$/u,
  },
} as const;

type Prefix = keyof typeof SCRIPTS;

// Relative likelihood of each language being picked.
// G:7, H:2, L:1  → Greek dominates, Hebrew is twice as likely as Latin.
const WEIGHTS: Record<Prefix, number> = { G: 5, H: 1, L: 4 };

// Roman capitals: uppercase, U→V, J→I.
const latinCaps = (w: string) => {
  const m = w.match(/^(.*?)(\s*\([^)]*\))?$/u)!;
  const head = m[1]
    .toUpperCase()
    .normalize("NFD")
    .replace(/U/g, "V")
    .replace(/J/g, "I")
    .normalize("NFC");
  return head + (m[2] ?? "");
};

const enrich = (raw: RawWord): Word => {
  const s = SCRIPTS[raw.id[0] as Prefix];
  if (!s) throw new Error(`Unknown id prefix: ${raw.id}`);
  // Build-time check only: validate the data, don't decide from it
  if (import.meta.env.SSR && !s.re.test(raw.lemma)) {
    throw new Error(`${raw.id}: "${raw.lemma}" is not ${s.script} script`);
  }
  return {
    ...raw,
    lang: raw.lang ?? s.lang,
    script: s.script,
    dir: s.dir,
    display: s.script === "latin" ? latinCaps(raw.lemma) : raw.lemma,
  };
};

const lemmas: Word[] = [
  ...(greek as RawWord[]),
  ...(hebrew as RawWord[]),
  ...(latin as RawWord[]),
].map(enrich);

const pools = Object.fromEntries(
  (Object.keys(SCRIPTS) as Prefix[]).map(p => [
    p,
    lemmas.filter(w => w.id[0] === p),
  ])
) as Record<Prefix, Word[]>;

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

export const dayKey = (d = new Date()) => Math.floor(d.getTime() / 86_400_000);

export const POS: Record<string, string> = {
  n: "noun",
  adj: "adjective",
  v: "verb",
};

// Server pathname ("/posts/") and location.pathname must hash identically.
export const pathKey = (p: string) => p.replace(/\/+$/, "") || "/";

export const pickWord = (path: string, day = dayKey()): Word => {
  const key = `${day}:${pathKey(path)}`;
  const active = (Object.keys(WEIGHTS) as Prefix[]).filter(
    p => WEIGHTS[p] > 0 && pools[p].length
  );
  const total = active.reduce((n, p) => n + WEIGHTS[p], 0);

  let r = hash(key) % total;
  for (const p of active) {
    if (r < WEIGHTS[p]) return pools[p][hash(`${key}:${p}`) % pools[p].length];
    r -= WEIGHTS[p];
  }
  return lemmas[0]; // unreachable unless everything is empty
};
