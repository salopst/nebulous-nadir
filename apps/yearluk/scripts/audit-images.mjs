#!/usr/bin/env node
/**
 * Non-destructive image & media hygiene audit for apps/yearluk.
 *
 * Scans src/content/images/ and all src/content/ Markdown files without
 * modifying or deleting any files. Run with `--json` for machine output.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const imagesDir = path.join(root, "src/content/images");
const contentDir = path.join(root, "src/content");
const jsonMode = process.argv.includes("--json");

const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".svg"]);

function walkFiles(dir, predicate) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".astro") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name.startsWith("_")) continue;
      out.push(...walkFiles(full, predicate));
    } else if (predicate(full)) {
      out.push(full);
    }
  }
  return out;
}

const contentFiles = walkFiles(contentDir, f => /\.(md|mdx)$/i.test(f));
const allContentText = contentFiles
  .map(f => fs.readFileSync(f, "utf8"))
  .join("\n");

const allFiles = fs
  .readdirSync(imagesDir)
  .map(name => {
    const full = path.join(imagesDir, name);
    const stat = fs.statSync(full);
    return stat.isFile()
      ? { name, ext: path.extname(name).toLowerCase(), bytes: stat.size }
      : null;
  })
  .filter(Boolean);

const nonImages = allFiles.filter(f => !IMAGE_EXTS.has(f.ext));
const unreferenced = allFiles
  .filter(f => IMAGE_EXTS.has(f.ext) && !allContentText.includes(f.name))
  .sort((a, b) => b.bytes - a.bytes);
const oversized = allFiles
  .filter(f => IMAGE_EXTS.has(f.ext) && f.bytes >= 1.5 * 1024 * 1024)
  .sort((a, b) => b.bytes - a.bytes);

const externalRefs = [];
const brokenLocalRefs = [];
const mdImgRe = /!\[[^\]]*\]\(([^)]+)\)/g;

for (const file of contentFiles) {
  const text = fs.readFileSync(file, "utf8");
  const relFile = path.relative(root, file);
  for (const m of text.matchAll(mdImgRe)) {
    const raw = m[1].trim().split(/\s+/)[0].replace(/^<|>$/g, "");
    if (/^https?:\/\//i.test(raw)) {
      externalRefs.push({ file: relFile, url: raw });
    } else if (raw.startsWith("/")) {
      const candidate = path.join(root, raw.slice(1));
      if (!fs.existsSync(candidate)) {
        brokenLocalRefs.push({ file: relFile, ref: raw });
      }
    } else {
      const candidate = path.resolve(path.dirname(file), decodeURI(raw));
      if (!fs.existsSync(candidate)) {
        brokenLocalRefs.push({ file: relFile, ref: raw });
      }
    }
  }
}

const totalBytes = allFiles.reduce((s, f) => s + f.bytes, 0);
const report = {
  summary: {
    totalFiles: allFiles.length,
    totalMB: Number((totalBytes / 1024 / 1024).toFixed(2)),
    nonImageStrays: nonImages.length,
    unreferencedImages: unreferenced.length,
    oversizedImagesOver1_5MB: oversized.length,
    externalImageRefs: externalRefs.length,
    brokenLocalRefs: brokenLocalRefs.length,
  },
  nonImages,
  oversized,
  externalRefs,
  brokenLocalRefs,
  unreferenced,
};

if (jsonMode) {
  console.log(JSON.stringify(report, null, 2));
  process.exit(0);
}

const fmtMB = b => `${(b / 1024 / 1024).toFixed(2)} MB`;
console.log("yearluk image hygiene audit (read-only)\n");
console.log(`Total files in src/content/images/: ${allFiles.length} (${fmtMB(totalBytes)})`);
console.log(`Non-image stray files:              ${nonImages.length}`);
console.log(`Unreferenced image files:           ${unreferenced.length}`);
console.log(`Oversized source images (>=1.5 MB): ${oversized.length}`);
console.log(`External image URLs in posts:       ${externalRefs.length}`);
console.log(`Broken local image refs:            ${brokenLocalRefs.length}`);

if (nonImages.length) {
  console.log("\nNon-image files in src/content/images/:");
  for (const f of nonImages) console.log(`  ${fmtMB(f.bytes).padStart(8)}  ${f.name}`);
}
if (brokenLocalRefs.length) {
  console.log("\nBroken local image references:");
  for (const r of brokenLocalRefs) console.log(`  ${r.file}: ${r.ref}`);
}
if (externalRefs.length) {
  console.log("\nExternal image URLs (check for link rot):");
  for (const r of externalRefs) console.log(`  ${r.file}: ${r.url}`);
}
if (unreferenced.length) {
  console.log(`\nTop unreferenced images (${unreferenced.length} total):`);
  for (const f of unreferenced.slice(0, 15)) {
    console.log(`  ${fmtMB(f.bytes).padStart(8)}  ${f.name}`);
  }
  if (unreferenced.length > 15) {
    console.log(`  ... and ${unreferenced.length - 15} more (run with --json for full list)`);
  }
}
