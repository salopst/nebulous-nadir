#!/usr/bin/env node
// $NEWBLOG/scripts/validate-frontmatter.ts
// Version: 2.2.0
// Updated: 2026-11-27T15:05:00Z

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "astro/zod";

const SCRIPT_VERSION = "2.2.0";

const CANONICAL_DATE_FIELDS = ["pubDatetime", "modDatetime"] as const;
type CanonicalDateField = (typeof CANONICAL_DATE_FIELDS)[number];

// Legacy / alternate spellings -> canonical key.
const LEGACY_DATE_ALIASES: Record<string, CanonicalDateField> = {
  pubDateTime: "pubDatetime",
  pubdate: "pubDatetime",
  publishDate: "pubDatetime",
  published: "pubDatetime",
  date: "pubDatetime",
  modDateTime: "modDatetime",
  lastmod: "modDatetime",
  modified: "modDatetime",
  updatedAt: "modDatetime",
  updated: "modDatetime",
};

const ALL_DATE_KEYS: readonly string[] = [
  ...CANONICAL_DATE_FIELDS,
  ...Object.keys(LEGACY_DATE_ALIASES),
];

const ORIGINS = [
  "posterous",
  "blogger",
  "wordpress",
  "hugo",
  "astro",
  "scratch",
] as const;

const ALLOWED_IMAGE_EXT = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".gif",
  ".svg",
]);

const postsSchema = z
  .object({
    title: z.string().min(1),
    author: z.string().default("salopst"),
    pubDatetime: z.date(),
    modDatetime: z.date().optional().nullable(),
    featured: z.boolean().optional(),
    draft: z.boolean().optional(),
    origin: z.enum(ORIGINS).default("astro"),
    tags: z.array(z.string()).default(["others"]),
    series: z.string().optional(),
    ogImage: z.union([z.string(), z.record(z.string(), z.any())]).optional(),
    image: z
      .object({
        src: z.string().min(1),
        alt: z.string().trim().min(1),
      })
      .strict()
      .optional(),
    description: z.string(),
    canonicalURL: z.string().optional(),
    hideEditPost: z.boolean().optional(),
    timezone: z.string().optional(),
    toc: z.boolean().default(true),
    math: z.boolean().default(true),
    cite: z.boolean().default(true),
    comments: z.boolean().default(true),
    forLLMs: z.string().optional(),
    // legacy aliases, tolerated but reported
    date: z.date().optional(),
    updated: z.date().optional(),
  })
  .strict();

type PostData = z.infer<typeof postsSchema>;

const KNOWN_KEYS = Object.keys(postsSchema.shape);

interface Cli {
  dir?: string;
  write: boolean;
  dryRun: boolean;
  verbose: boolean;
  help: boolean;
}

const FRONTMATTER_RE = /^(---\r?\n)([\s\S]*?)(\r?\n---)(?:\r?\n|$)/;

function usage(): void {
  console.log(`validate-frontmatter v${SCRIPT_VERSION}

Usage: validate-frontmatter [options] [dir]

Options:
  -d, --dir <path>   Target posts directory (default: $NEWBLOG/src/content/posts)
      --write        Normalize legacy date keys and lock date values to UTC
      --lock, --fix  Aliases for --write
      --dry-run      Show what --write would change without touching files
  -v, --verbose      Print files that pass
  -h, --help         Show this help

Exit codes: 0 clean, 1 validation failures, 2 usage error`);
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parseArgs(argv: string[]): Cli {
  const out: Cli = { write: false, dryRun: false, verbose: false, help: false };
  const rest: string[] = [];

  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--") {
      rest.push(...argv.slice(i + 1));
      break;
    }
    switch (a) {
      case "--write":
      case "--lock":
      case "--fix":
        out.write = true;
        break;
      case "--dry-run":
        out.dryRun = true;
        break;
      case "--verbose":
      case "-v":
        out.verbose = true;
        break;
      case "--help":
      case "-h":
        out.help = true;
        break;
      case "--dir":
      case "-d":
        out.dir = argv[++i];
        break;
      default:
        if (a.startsWith("--dir=")) out.dir = a.slice("--dir=".length);
        else if (a.startsWith("-")) throw new Error(`Unknown flag: ${a}`);
        else rest.push(a);
    }
  }

  if (!out.dir && rest.length > 0) out.dir = rest[0];
  if (rest.length > 1) {
    throw new Error(`Unexpected extra argument: ${rest.slice(1).join(" ")}`);
  }
  return out;
}

function resolveTargetDir(
  cliDir: string | undefined,
  env: NodeJS.ProcessEnv
): { dir: string; source: string } {
  const defaultDir =
    "/home/salopst/code/astro-sites/nebulous-nadir/apps/yearluk/src/content/posts/";

  if (cliDir) return { dir: path.resolve(cliDir), source: "--dir/positional" };

  if (env.NEWBLOG && env.NEWBLOG.trim().length > 0) {
    const envPath = env.NEWBLOG.trim();
    const suffix = path.join("src", "content", "posts");
    const resolved = envPath.endsWith(suffix)
      ? envPath
      : path.join(envPath, suffix);
    return { dir: path.resolve(resolved), source: "env.NEWBLOG" };
  }

  return { dir: path.resolve(defaultDir), source: "default fallback" };
}

function toValidDate(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === "number") {
    // epoch seconds vs milliseconds
    const d = new Date(value < 1e11 ? value * 1000 : value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof value === "string") {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

// Canonical UTC timestamp, no fractional milliseconds: 2026-10-14T09:00:00Z
function formatLockedDate(d: Date): string {
  return d.toISOString().replace(/\.\d{3}Z$/, "Z");
}

function checkImage(
  src: string,
  projectRoot: string,
  rootKnown: boolean
): string[] {
  if (/^https?:\/\//i.test(src)) return [];

  if (!src.startsWith("/")) {
    return [
      "image.src: must be an absolute path from the project root, or an http(s) URL",
    ];
  }

  const ext = path.extname(src).toLowerCase();
  if (!ALLOWED_IMAGE_EXT.has(ext)) {
    return [`image.src: unsupported extension "${ext || "(none)"}"`];
  }

  if (!rootKnown) return [];

  const abs = path.join(projectRoot, src);
  if (!fs.existsSync(abs)) return [`image.src: file not found at ${abs}`];

  return [];
}

function collectMarkdownFiles(rootDir: string): string[] {
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.mdx?$/.test(entry.name)) out.push(full);
    }
  };
  walk(rootDir);
  return out.sort();
}

function findDuplicateKeys(frontmatter: string): string[] {
  const seen = new Set<string>();
  const dups = new Set<string>();
  for (const line of frontmatter.split(/\r?\n/)) {
    const m = /^([A-Za-z_][\w-]*)\s*:/.exec(line);
    if (!m) continue;
    if (seen.has(m[1])) dups.add(m[1]);
    else seen.add(m[1]);
  }
  return [...dups];
}

function renameKey(frontmatter: string, from: string, to: string): string {
  const re = new RegExp(`^${escapeRe(from)}(?=\\s*:)`, "m");
  return frontmatter.replace(re, to);
}

function lockDateLine(
  frontmatter: string,
  key: string,
  iso: string
): { text: string; changed: boolean } {
  const re = new RegExp(`^(${escapeRe(key)}\\s*:\\s*).+?\\s*$`, "m");
  if (!re.test(frontmatter)) return { text: frontmatter, changed: false };
  const text = frontmatter.replace(
    re,
    (_m, prefix: string) => `${prefix}${iso}`
  );
  return { text, changed: text !== frontmatter };
}

function spliceFrontmatter(raw: string, nextFrontmatter: string): string {
  const m = FRONTMATTER_RE.exec(raw);
  if (!m) return raw;
  const start = m[1].length;
  return raw.slice(0, start) + nextFrontmatter + raw.slice(start + m[2].length);
}

function closestKey(key: string): string | undefined {
  const alias = LEGACY_DATE_ALIASES[key];
  if (alias) return alias;
  const lower = key.toLowerCase();
  return KNOWN_KEYS.find(k => k.toLowerCase() === lower);
}

function main(): number {
  let cli: Cli;
  try {
    cli = parseArgs(process.argv);
  } catch (err: any) {
    console.error(`error: ${err?.message ?? String(err)}\n`);
    usage();
    return 2;
  }

  if (cli.help) {
    usage();
    return 0;
  }

  const mode = cli.write ? (cli.dryRun ? "WRITE/DRY-RUN" : "WRITE") : "CHECK";
  const { dir, source } = resolveTargetDir(cli.dir, process.env);

  console.log(`validate-frontmatter v${SCRIPT_VERSION} | mode=${mode}`);
  console.log(`Target directory (${source}): ${dir}`);

  if (!fs.existsSync(dir)) {
    console.error(`Directory not found: ${dir}`);
    return 2;
  }

  // posts dir is <app>/src/content/posts, so the app root is three levels up
  const projectRoot = path.resolve(dir, "..", "..", "..");
  const projectRootKnown = fs.existsSync(
    path.join(projectRoot, "src", "content", "posts")
  );

  const files = collectMarkdownFiles(dir);
  let failed = 0;
  let changedCount = 0;

  for (const file of files) {
    const raw = fs.readFileSync(file, "utf8");
    const problems: string[] = [];
    const changes: string[] = [];
    let parsedData: PostData | null = null;

    const fmMatch = FRONTMATTER_RE.exec(raw);
    if (!fmMatch) {
      problems.push("(root): no frontmatter block");
    } else {
      const frontmatter = fmMatch[2];

      let parsed: matter.GrayMatterFile<string> | null = null;
      try {
        parsed = matter(fmMatch[0]);
      } catch (err: any) {
        problems.push(`(yaml): ${err?.message ?? String(err)}`);
      }

      if (parsed) {
        for (const dup of findDuplicateKeys(frontmatter)) {
          problems.push(`${dup}: duplicate key`);
        }

        const data: Record<string, unknown> = { ...parsed.data };
        const renames: Array<[string, string]> = [];

        for (const [legacy, canonical] of Object.entries(LEGACY_DATE_ALIASES)) {
          if (data[legacy] !== undefined && data[canonical] === undefined) {
            data[canonical] = data[legacy];
            delete data[legacy];
            renames.push([legacy, canonical]);
            problems.push(`${legacy}: legacy key, expected ${canonical}`);
          }
        }

        for (const key of ALL_DATE_KEYS) {
          if (data[key] === undefined || data[key] === null) continue;
          const coerced = toValidDate(data[key]);
          if (coerced) data[key] = coerced;
        }

        const result = postsSchema.safeParse(data);
        if (result.success) {
          parsedData = result.data;

          if (parsedData.image) {
            problems.push(
              ...checkImage(parsedData.image.src, projectRoot, projectRootKnown)
            );
          }

          const { pubDatetime, modDatetime } = parsedData;
          if (
            pubDatetime instanceof Date &&
            modDatetime instanceof Date &&
            modDatetime.getTime() < pubDatetime.getTime()
          ) {
            problems.push("modDatetime: earlier than pubDatetime");
          }
        } else {
          for (const issue of result.error.issues) {
            if (issue.code === "unrecognized_keys") {
              for (const key of issue.keys) {
                const guess = closestKey(key);
                problems.push(
                  `${key}: unrecognized key${guess ? ` (did you mean "${guess}"?)` : ""}`
                );
              }
              continue;
            }
            const field = issue.path.join(".") || "(root)";
            problems.push(`${field}: ${issue.message}`);
          }
        }

        if (cli.write) {
          let fm = frontmatter;
          for (const [from, to] of renames) {
            fm = renameKey(fm, from, to);
            changes.push(`${from}→${to}`);
          }
          for (const key of CANONICAL_DATE_FIELDS) {
            const value = parsedData?.[key];
            if (!(value instanceof Date)) continue;
            const res = lockDateLine(fm, key, formatLockedDate(value));
            if (res.changed) {
              fm = res.text;
              changes.push(`locked ${key}`);
            }
          }
          if (changes.length > 0) {
            if (!cli.dryRun) {
              fs.writeFileSync(file, spliceFrontmatter(raw, fm), "utf8");
            }
            changedCount++;
          }
        }
      }
    }

    if (problems.length > 0) {
      console.log(`\n✗ ${file}`);
      for (const problem of problems) console.log(`   ${problem}`);
      failed++;
      if (changes.length > 0) {
        const verb = cli.dryRun ? "would apply" : "applied";
        console.log(`   → ${verb}: ${changes.join(", ")} — re-run to validate`);
      }
      continue;
    }

    if (changes.length > 0) {
      const verb = cli.dryRun ? "would fix" : "fixed";
      console.log(`✓ ${verb}: ${file} (${changes.join(", ")})`);
    } else if (cli.verbose) {
      console.log(`✓ ${file}`);
    }
  }

  const passed = files.length - failed;
  console.log(`\n${passed}/${files.length} files passed.`);
  if (cli.write) {
    console.log(
      `${changedCount} file(s) ${cli.dryRun ? "would be updated" : "updated"}.`
    );
  }

  return failed > 0 ? 1 : 0;
}

process.exitCode = main();
