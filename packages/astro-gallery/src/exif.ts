import { createRequire } from "node:module";
import { join } from "node:path";

/**
 * Build-time, privacy-first EXIF extractor.
 *
 * Parses standard TIFF/EXIF IFD0 + ExifIFD buffers returned by Sharp without
 * external parser dependencies. Intentionally skips the GPS IFD (0x8825) so
 * personal photo locations are never published.
 */

export interface PhotoExif {
  camera?: string;
  lens?: string;
  focalLength?: string;
  aperture?: string;
  shutter?: string;
  iso?: string;
  takenAt?: string;
  dimensions?: string;
}

export interface PhotoMeta {
  width?: number;
  height?: number;
  exif?: PhotoExif;
}

const IFD0_MAKE = 0x010f;
const IFD0_MODEL = 0x0110;
const IFD0_DATETIME = 0x0132;
const IFD0_EXIF_POINTER = 0x8769;

const EXIF_EXPOSURE_TIME = 0x829a;
const EXIF_FNUMBER = 0x829d;
const EXIF_ISO = 0x8827;
const EXIF_DATETIME_ORIGINAL = 0x9003;
const EXIF_FOCAL_LENGTH = 0x920a;
const EXIF_FOCAL_LENGTH_35MM = 0xa405;
const EXIF_LENS_MODEL = 0xa434;

// TIFF field type byte sizes: 1=BYTE, 2=ASCII, 3=SHORT, 4=LONG, 5=RATIONAL,
// 7=UNDEFINED, 9=SLONG, 10=SRATIONAL.
const TYPE_SIZE: Record<number, number> = {
  1: 1,
  2: 1,
  3: 2,
  4: 4,
  5: 8,
  7: 1,
  9: 4,
  10: 8,
};

function readAscii(view: DataView, offset: number, count: number): string {
  const end = Math.min(view.byteLength, offset + count);
  let out = "";
  for (let i = offset; i < end; i++) {
    const ch = view.getUint8(i);
    if (ch === 0) break;
    if (ch >= 32 && ch <= 126) out += String.fromCharCode(ch);
  }
  return out.trim();
}

function readEntryValue(
  view: DataView,
  tiffStart: number,
  entryOffset: number,
  le: boolean
): number | string | [number, number] | undefined {
  if (entryOffset + 12 > view.byteLength) return undefined;
  const type = view.getUint16(entryOffset + 2, le);
  const count = view.getUint32(entryOffset + 4, le);
  const size = TYPE_SIZE[type];
  if (!size || count === 0) return undefined;

  const byteLen = size * count;
  const valueOffset =
    byteLen <= 4
      ? entryOffset + 8
      : tiffStart + view.getUint32(entryOffset + 8, le);

  if (valueOffset < tiffStart || valueOffset + byteLen > view.byteLength) {
    return undefined;
  }

  if (type === 2) {
    return readAscii(view, valueOffset, count);
  }
  if (type === 3) {
    return view.getUint16(valueOffset, le);
  }
  if (type === 4) {
    return view.getUint32(valueOffset, le);
  }
  if (type === 5) {
    const num = view.getUint32(valueOffset, le);
    const den = view.getUint32(valueOffset + 4, le);
    return den === 0 ? undefined : [num, den];
  }
  if (type === 9) {
    return view.getInt32(valueOffset, le);
  }
  if (type === 10) {
    const num = view.getInt32(valueOffset, le);
    const den = view.getInt32(valueOffset + 4, le);
    return den === 0 ? undefined : [num, den];
  }
  return undefined;
}

function readIfd(
  view: DataView,
  tiffStart: number,
  ifdRelOffset: number,
  le: boolean
): Map<number, number | string | [number, number]> {
  const tags = new Map<number, number | string | [number, number]>();
  const start = tiffStart + ifdRelOffset;
  if (start < tiffStart || start + 2 > view.byteLength) return tags;

  const count = view.getUint16(start, le);
  // Guard against malformed headers with huge tag counts.
  const limit = Math.min(count, 256);
  for (let i = 0; i < limit; i++) {
    const entryOffset = start + 2 + i * 12;
    if (entryOffset + 12 > view.byteLength) break;
    const tag = view.getUint16(entryOffset, le);
    const val = readEntryValue(view, tiffStart, entryOffset, le);
    if (val !== undefined) tags.set(tag, val);
  }
  return tags;
}

function formatCamera(make?: string, model?: string): string | undefined {
  const cleanMake = make?.replace(/\s+/g, " ").trim() ?? "";
  const cleanModel = model?.replace(/\s+/g, " ").trim() ?? "";
  if (!cleanMake && !cleanModel) return undefined;
  if (!cleanMake) return cleanModel;
  if (!cleanModel) return cleanMake;
  // Avoid "Canon Canon EOS 60D" or "NIKON CORPORATION NIKON D700".
  const firstWord = cleanMake.split(" ")[0].toLowerCase();
  if (cleanModel.toLowerCase().startsWith(firstWord)) return cleanModel;
  return `${cleanMake} ${cleanModel}`;
}

function formatShutter(val: [number, number]): string | undefined {
  const [num, den] = val;
  if (num <= 0 || den <= 0) return undefined;
  const sec = num / den;
  if (sec >= 1) {
    const rounded = Number.isInteger(sec)
      ? String(sec)
      : sec.toFixed(1).replace(/\.0$/, "");
    return `${rounded} s`;
  }
  const recip = Math.round(den / num);
  return recip >= 2 ? `1/${recip} s` : `${sec.toFixed(2)} s`;
}

function formatAperture(val: [number, number]): string | undefined {
  const [num, den] = val;
  if (num <= 0 || den <= 0) return undefined;
  const f = num / den;
  return `f/${Number.isInteger(f) ? f : f.toFixed(1).replace(/\.0$/, "")}`;
}

function formatFocalLength(
  actual?: [number, number],
  eq35?: number
): string | undefined {
  const parts: string[] = [];
  if (actual && actual[0] > 0 && actual[1] > 0) {
    const mm = actual[0] / actual[1];
    parts.push(
      `${Number.isInteger(mm) ? mm : mm.toFixed(1).replace(/\.0$/, "")} mm`
    );
  }
  if (typeof eq35 === "number" && eq35 > 0) {
    const eqStr = `${Math.round(eq35)} mm`;
    if (parts.length === 0) {
      parts.push(eqStr);
    } else if (parts[0] !== eqStr) {
      parts[0] = `${parts[0]} (${eqStr} eq.)`;
    }
  }
  return parts[0];
}

function formatExifDate(raw?: string): string | undefined {
  if (!raw) return undefined;
  const m = /^(\d{4}):(\d{2}):(\d{2})(?:[ T](\d{2}):(\d{2}))?/.exec(raw.trim());
  if (!m) return undefined;
  const [, y, mo, d, hh, mm] = m;
  if (y === "0000") return undefined;
  return hh && mm ? `${y}-${mo}-${d} ${hh}:${mm}` : `${y}-${mo}-${d}`;
}

/**
 * Parse a raw TIFF/EXIF buffer (with or without leading `Exif\0\0` APP1 header).
 * GPS IFD tags are intentionally ignored.
 */
export function parseExifBuffer(
  input: Uint8Array
): Omit<PhotoExif, "dimensions"> {
  if (input.byteLength < 8) return {};
  const view = new DataView(input.buffer, input.byteOffset, input.byteLength);

  // Locate TIFF header ("II" = 0x4949 or "MM" = 0x4d4d), allowing optional "Exif\0\0".
  let tiffStart = 0;
  if (
    input.byteLength >= 14 &&
    input[0] === 0x45 &&
    input[1] === 0x78 &&
    input[2] === 0x69 &&
    input[3] === 0x66 &&
    input[4] === 0x00 &&
    input[5] === 0x00
  ) {
    tiffStart = 6;
  }

  const b0 = view.getUint8(tiffStart);
  const b1 = view.getUint8(tiffStart + 1);
  let le: boolean;
  if (b0 === 0x49 && b1 === 0x49) le = true;
  else if (b0 === 0x4d && b1 === 0x4d) le = false;
  else return {};

  if (view.getUint16(tiffStart + 2, le) !== 42) return {};
  const ifd0Offset = view.getUint32(tiffStart + 4, le);
  const ifd0 = readIfd(view, tiffStart, ifd0Offset, le);

  const exifPtr = ifd0.get(IFD0_EXIF_POINTER);
  const exifIfd =
    typeof exifPtr === "number"
      ? readIfd(view, tiffStart, exifPtr, le)
      : new Map();

  const make =
    typeof ifd0.get(IFD0_MAKE) === "string"
      ? (ifd0.get(IFD0_MAKE) as string)
      : undefined;
  const model =
    typeof ifd0.get(IFD0_MODEL) === "string"
      ? (ifd0.get(IFD0_MODEL) as string)
      : undefined;
  const lens =
    typeof exifIfd.get(EXIF_LENS_MODEL) === "string"
      ? (exifIfd.get(EXIF_LENS_MODEL) as string)
      : undefined;

  const exp = exifIfd.get(EXIF_EXPOSURE_TIME);
  const fnum = exifIfd.get(EXIF_FNUMBER);
  const isoRaw = exifIfd.get(EXIF_ISO);
  const focal = exifIfd.get(EXIF_FOCAL_LENGTH);
  const focal35 = exifIfd.get(EXIF_FOCAL_LENGTH_35MM);
  const dtOrig =
    typeof exifIfd.get(EXIF_DATETIME_ORIGINAL) === "string"
      ? (exifIfd.get(EXIF_DATETIME_ORIGINAL) as string)
      : typeof ifd0.get(IFD0_DATETIME) === "string"
        ? (ifd0.get(IFD0_DATETIME) as string)
        : undefined;

  const result: Omit<PhotoExif, "dimensions"> = {};
  const camera = formatCamera(make, model);
  if (camera) result.camera = camera;
  if (lens) result.lens = lens;
  const focalLength = formatFocalLength(
    Array.isArray(focal) ? focal : undefined,
    typeof focal35 === "number" ? focal35 : undefined
  );
  if (focalLength) result.focalLength = focalLength;
  const aperture = Array.isArray(fnum) ? formatAperture(fnum) : undefined;
  if (aperture) result.aperture = aperture;
  const shutter = Array.isArray(exp) ? formatShutter(exp) : undefined;
  if (shutter) result.shutter = shutter;
  if (typeof isoRaw === "number" && isoRaw > 0) result.iso = `ISO ${isoRaw}`;
  const takenAt = formatExifDate(dtOrig);
  if (takenAt) result.takenAt = takenAt;

  return result;
}

const metaCache = new Map<string, Promise<PhotoMeta | undefined>>();
let sharpLoader:
  Promise<typeof import("sharp").default | undefined> | undefined;

async function loadSharp() {
  if (!sharpLoader) {
    sharpLoader = (async () => {
      try {
        return (await import("sharp")).default;
      } catch {
        // Under pnpm strict layout, peerDependency `sharp` may live in the consuming app's node_modules.
        try {
          const req = createRequire(join(process.cwd(), "package.json"));
          return req("sharp") as typeof import("sharp").default;
        } catch {
          return undefined;
        }
      }
    })();
  }
  return sharpLoader;
}

/**
 * Reads image dimensions and safe EXIF fields from disk via Sharp, cached per path.
 * Returns `exif: undefined` when a file has no camera/date EXIF tags.
 */
export function readPhotoMeta(
  filePath: string
): Promise<PhotoMeta | undefined> {
  const cached = metaCache.get(filePath);
  if (cached) return cached;

  const promise = (async (): Promise<PhotoMeta | undefined> => {
    const sharp = await loadSharp();
    if (!sharp) return undefined;
    try {
      const meta = await sharp(filePath).metadata();
      const rotated =
        meta.orientation && meta.orientation >= 5 && meta.orientation <= 8;
      const width = rotated ? meta.height : meta.width;
      const height = rotated ? meta.width : meta.height;

      let exif: PhotoExif | undefined;
      if (meta.exif) {
        const parsed = parseExifBuffer(meta.exif);
        if (Object.keys(parsed).length > 0) {
          exif = {
            ...parsed,
            ...(width && height ? { dimensions: `${width} × ${height}` } : {}),
          };
        }
      }
      return { width, height, exif };
    } catch {
      return undefined;
    }
  })();

  metaCache.set(filePath, promise);
  return promise;
}

export async function readPhotoExif(
  filePath: string
): Promise<PhotoExif | undefined> {
  const meta = await readPhotoMeta(filePath);
  return meta?.exif;
}

/** Compact JSON string suitable for a `data-exif` HTML attribute. */
export function serializeExifAttr(exif?: PhotoExif): string | undefined {
  if (!exif) return undefined;
  const entries = Object.entries(exif).filter(([, v]) => Boolean(v));
  if (entries.length === 0) return undefined;
  return JSON.stringify(Object.fromEntries(entries));
}

/** Single-line human summary, e.g. "Canon EOS 60D · 50 mm · f/2.8 · 1/250 s · ISO 400". */
export function formatExifSummary(exif: PhotoExif): string {
  return [exif.camera, exif.focalLength, exif.aperture, exif.shutter, exif.iso]
    .filter(Boolean)
    .join(" · ");
}
