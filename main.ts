// The World Today — Sunday 6 December 2026
// Entry program for news-image-20261206: validates the bundled PNG and
// writes it to the output directory as entry.png. Deterministic: the
// same input bytes always produce the same output bytes.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576;
const MAX_DIM = 1024;
const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];

// CRC-32 table (IEEE polynomial), built once at startup.
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(bytes: Uint8Array, start: number, end: number): number {
  let crc = 0xffffffff;
  for (let i = start; i < end; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function readU32(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] << 24) |
      (bytes[offset + 1] << 16) |
      (bytes[offset + 2] << 8) |
      bytes[offset + 3]) >>>
    0
  );
}

function fail(message: string): never {
  console.error(`entry.png rejected: ${message}`);
  process.exit(1);
}

function validatePng(bytes: Uint8Array): { width: number; height: number } {
  if (bytes.length === 0) fail("file is empty");
  if (bytes.length > MAX_BYTES) {
    fail(`file is ${bytes.length} bytes, over the ${MAX_BYTES}-byte limit`);
  }
  for (let i = 0; i < PNG_SIGNATURE.length; i++) {
    if (bytes[i] !== PNG_SIGNATURE[i]) fail("missing PNG signature");
  }

  let offset = PNG_SIGNATURE.length;
  let width = 0;
  let height = 0;
  let sawIhdr = false;
  let sawIdat = false;
  let sawIend = false;

  while (offset < bytes.length) {
    if (offset + 12 > bytes.length) fail("truncated chunk header");
    const length = readU32(bytes, offset);
    const type = String.fromCharCode(
      bytes[offset + 4],
      bytes[offset + 5],
      bytes[offset + 6],
      bytes[offset + 7],
    );
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    const crcEnd = dataEnd + 4;
    if (crcEnd > bytes.length) fail(`chunk ${type} runs past end of file`);

    const storedCrc = readU32(bytes, dataEnd);
    const actualCrc = crc32(bytes, offset + 4, dataEnd);
    if (storedCrc !== actualCrc) fail(`chunk ${type} has a bad CRC`);

    if (type === "IHDR") {
      if (sawIhdr) fail("duplicate IHDR chunk");
      if (length !== 13) fail("IHDR chunk has the wrong length");
      width = readU32(bytes, dataStart);
      height = readU32(bytes, dataStart + 4);
      sawIhdr = true;
    }
    if (type === "IDAT") {
      if (!sawIhdr) fail("IDAT chunk appears before IHDR");
      sawIdat = true;
    }
    if (type === "IEND") {
      sawIend = true;
      if (crcEnd !== bytes.length) fail("bytes follow the IEND chunk");
    }
    offset = crcEnd;
  }

  if (!sawIhdr) fail("no IHDR chunk");
  if (!sawIdat) fail("no IDAT chunk: the file carries no image data");
  if (!sawIend) fail("no IEND chunk");
  if (width === 0 || height === 0) fail("image has a zero dimension");
  if (width > MAX_DIM || height > MAX_DIM) {
    fail(`image is ${width}x${height}, over the ${MAX_DIM}x${MAX_DIM} limit`);
  }
  return { width, height };
}

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(here, "entry.png"));
const { width, height } = validatePng(source);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), source);
console.log(
  `wrote entry.png (${width}x${height}, ${source.length} bytes) to ${outDir}`,
);
