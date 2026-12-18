import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatExifSummary,
  parseExifBuffer,
  serializeExifAttr,
} from "./exif.ts";

/**
 * Helper to synthesize a minimal valid TIFF/EXIF buffer in either little-endian
 * ("II") or big-endian ("MM") byte order, including an optional GPS IFD to prove
 * GPS tags are never extracted.
 */
function buildSyntheticExif(le: boolean, withApp1Prefix: boolean): Uint8Array {
  const buf = new ArrayBuffer(512);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);
  let base = 0;

  if (withApp1Prefix) {
    bytes.set([0x45, 0x78, 0x69, 0x66, 0x00, 0x00], 0); // "Exif\0\0"
    base = 6;
  }

  // TIFF header
  bytes[base] = le ? 0x49 : 0x4d;
  bytes[base + 1] = le ? 0x49 : 0x4d;
  view.setUint16(base + 2, 42, le);
  view.setUint32(base + 4, 8, le); // IFD0 offset

  // String & rational storage area starts at TIFF offset 200.
  let dataCursor = 200;
  const writeAscii = (s: string) => {
    const start = dataCursor;
    for (let i = 0; i < s.length; i++)
      bytes[base + dataCursor++] = s.charCodeAt(i);
    bytes[base + dataCursor++] = 0;
    return { offset: start, count: s.length + 1 };
  };
  const writeRational = (num: number, den: number) => {
    const start = dataCursor;
    view.setUint32(base + dataCursor, num, le);
    view.setUint32(base + dataCursor + 4, den, le);
    dataCursor += 8;
    return start;
  };

  const make = writeAscii("Canon");
  const model = writeAscii("Canon EOS 60D");
  const dtOrig = writeAscii("2016:04:23 14:22:09");
  const lens = writeAscii("EF50mm f/1.8 II");
  const fnumOff = writeRational(28, 10); // f/2.8
  const expOff = writeRational(1, 250); // 1/250 s
  const focalOff = writeRational(50, 1); // 50 mm

  const exifIfdOffset = 80;
  const gpsIfdOffset = 170;

  // IFD0 at TIFF offset 8: 4 entries (Make, Model, ExifIFD, GPSIFD)
  let pos = base + 8;
  view.setUint16(pos, 4, le);
  pos += 2;
  const writeEntry = (
    tag: number,
    type: number,
    count: number,
    valOrOff: number
  ) => {
    view.setUint16(pos, tag, le);
    view.setUint16(pos + 2, type, le);
    view.setUint32(pos + 4, count, le);
    if (type === 3 && count === 1) {
      view.setUint16(pos + 8, valOrOff, le);
    } else {
      view.setUint32(pos + 8, valOrOff, le);
    }
    pos += 12;
  };
  writeEntry(0x010f, 2, make.count, make.offset);
  writeEntry(0x0110, 2, model.count, model.offset);
  writeEntry(0x8769, 4, 1, exifIfdOffset);
  writeEntry(0x8825, 4, 1, gpsIfdOffset); // GPS pointer (must be ignored)

  // ExifIFD at TIFF offset 80: 6 entries
  pos = base + exifIfdOffset;
  view.setUint16(pos, 6, le);
  pos += 2;
  writeEntry(0x829a, 5, 1, expOff);
  writeEntry(0x829d, 5, 1, fnumOff);
  writeEntry(0x8827, 3, 1, 400); // ISO 400
  writeEntry(0x9003, 2, dtOrig.count, dtOrig.offset);
  writeEntry(0x920a, 5, 1, focalOff);
  writeEntry(0xa434, 2, lens.count, lens.offset);

  return bytes;
}

describe("parseExifBuffer", () => {
  it("parses little-endian EXIF with App1 prefix and deduplicates camera make", () => {
    const exif = parseExifBuffer(buildSyntheticExif(true, true));
    assert.deepEqual(exif, {
      camera: "Canon EOS 60D",
      lens: "EF50mm f/1.8 II",
      focalLength: "50 mm",
      aperture: "f/2.8",
      shutter: "1/250 s",
      iso: "ISO 400",
      takenAt: "2016-04-23 14:22",
    });
    assert.equal(
      formatExifSummary(exif),
      "Canon EOS 60D · 50 mm · f/2.8 · 1/250 s · ISO 400"
    );
  });

  it("parses big-endian raw TIFF EXIF without App1 prefix", () => {
    const exif = parseExifBuffer(buildSyntheticExif(false, false));
    assert.equal(exif.camera, "Canon EOS 60D");
    assert.equal(exif.aperture, "f/2.8");
    assert.equal(exif.shutter, "1/250 s");
    assert.equal(exif.iso, "ISO 400");
    assert.equal(exif.takenAt, "2016-04-23 14:22");
  });

  it("returns empty object for invalid/truncated buffers", () => {
    assert.deepEqual(parseExifBuffer(new Uint8Array([1, 2, 3])), {});
    assert.equal(serializeExifAttr({}), undefined);
  });
});
