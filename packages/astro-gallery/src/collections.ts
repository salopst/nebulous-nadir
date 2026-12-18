import { resolve } from "node:path";
import type { ImageMetadata } from "astro";

export interface AlbumPhoto {
  src: ImageMetadata;
  alt: string;
  caption?: string;
  filename: string;
  filePath?: string;
}

/**
 * Turns a raw filename like `01-sr-71-wing-skin.jpg` into `Sr 71 Wing Skin`
 * as an accessible fallback when no explicit alt text is configured.
 */
export function filenameToAlt(filename: string, fallback = "Photo"): string {
  const cleaned = filename
    .replace(/\.[^.]+$/, "")
    .replace(/^\d{4}-\d{2}-\d{2}[-_]/, "")
    .replace(/^\d+[-_]/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return fallback;
  return cleaned.replace(/\b\w/g, c => c.toUpperCase());
}

/**
 * Resolve a list of filenames (or prefix-matched photos) from an eager
 * `import.meta.glob<{ default: ImageMetadata }>` map into `AlbumPhoto[]`.
 */
export function resolvePhotosFromGlob(
  globMap: Record<string, { default: ImageMetadata }>,
  entries: Array<{ file: string; alt?: string; caption?: string }>,
  options: { projectRoot?: string } = {}
): AlbumPhoto[] {
  const byBasename = new Map<string, { key: string; meta: ImageMetadata }>();
  for (const [key, mod] of Object.entries(globMap)) {
    const base = key.split("/").pop();
    if (base) byBasename.set(base, { key, meta: mod.default });
  }

  const out: AlbumPhoto[] = [];
  for (const entry of entries) {
    const hit = byBasename.get(entry.file);
    if (!hit) continue;
    const filePath =
      options.projectRoot && hit.key.startsWith("/")
        ? resolve(options.projectRoot, hit.key.slice(1))
        : (hit.meta as ImageMetadata & { fsPath?: string }).fsPath;
    out.push({
      src: hit.meta,
      alt: entry.alt?.trim() || filenameToAlt(entry.file),
      caption: entry.caption?.trim() || entry.alt?.trim(),
      filename: entry.file,
      filePath,
    });
  }
  return out;
}
