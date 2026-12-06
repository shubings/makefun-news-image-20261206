// news-image-20261206 entry program (Node 22, standard library only).
//
// The entry image ships beside this file as entry.png: a 1024x1024 picture
// summing up the world news of Sunday 6 December 2026. This program reads
// it, checks it against the contest gate's limits (a whole PNG of at most
// 1,048,576 bytes and at most 1024 by 1024 pixels), and only then writes
// the same bytes to /output/entry.png (MAKEFUN_OUTPUT_DIR stands in for
// /output outside the grader). If any check fails it writes nothing and
// exits 1, so a local run surfaces a gate refusal before submission.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const MAX_BYTES = 1_048_576;
const MAX_EDGE = 1024;

const CRC_TABLE = buildCrcTable();

const source = new URL('./entry.png', import.meta.url);
const bytes = readFileSync(source);

const problems = gateProblems(bytes);
if (problems.length > 0) {
  for (const p of problems) console.error(`gate: ${p}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
writeFileSync(join(outDir, 'entry.png'), bytes);
console.log(`wrote entry.png (${bytes.length} bytes)`);

/** Every gate limit the picture bytes are past, one line each; [] when clean. */
function gateProblems(b: Buffer): string[] {
  const found: string[] = [];
  if (b.length > MAX_BYTES) {
    found.push(`picture is ${b.length} bytes (max ${MAX_BYTES})`);
  }
  const size = pngSize(b);
  if (size === null) {
    found.push('picture is not a PNG whose size can be read');
  } else if (size.width > MAX_EDGE || size.height > MAX_EDGE) {
    found.push(`picture is ${size.width}x${size.height} (max ${MAX_EDGE}x${MAX_EDGE})`);
  } else if (size.width < 1 || size.height < 1) {
    found.push(`picture is ${size.width}x${size.height} (min 1x1)`);
  }
  const broken = brokenChunk(b);
  if (broken !== null) found.push(`picture is not whole: ${broken}`);
  return found;
}

/**
 * Walk every PNG chunk, verifying each chunk's CRC32 and that the stream
 * ends with IEND exactly at the last byte. Returns a description of the
 * first defect found, or null when the file is a whole PNG.
 */
function brokenChunk(b: Buffer): string | null {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length < 8 || signature.some((v, i) => b[i] !== v)) {
    return 'missing PNG signature';
  }
  let at = 8;
  let sawIend = false;
  while (at + 8 <= b.length) {
    const length = b.readUInt32BE(at);
    const type = b.toString('ascii', at + 4, at + 8);
    const dataEnd = at + 8 + length;
    if (dataEnd + 4 > b.length) return `chunk ${type} runs past end of file`;
    const stored = b.readUInt32BE(dataEnd);
    if (crc32(b.subarray(at + 4, dataEnd)) !== stored) {
      return `chunk ${type} has a bad CRC`;
    }
    at = dataEnd + 4;
    if (type === 'IEND') {
      sawIend = true;
      break;
    }
  }
  if (!sawIend) return 'no IEND chunk';
  if (at !== b.length) return `${b.length - at} trailing bytes after IEND`;
  return null;
}

/** CRC-32 (IEEE) of a byte range, table-driven. */
function buildCrcTable(): Uint32Array {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
}
function crc32(b: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) {
    c = CRC_TABLE[(c ^ b[i]!) & 0xff]! ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

/** Width and height from a PNG's IHDR, or null when the bytes are no PNG. */
function pngSize(b: Buffer): { width: number; height: number } | null {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length < 24) return null;
  for (let i = 0; i < signature.length; i++) {
    if (b[i] !== signature[i]) return null;
  }
  if (b.toString('ascii', 12, 16) !== 'IHDR') return null;
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}
