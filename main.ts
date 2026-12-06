// make.fun news-image-20261206 entry program (Node 22, standard library only). v1.
// Rewritten for the Sunday 6 December 2026 edition: full chunk-walk PNG guard with
// CRC verification, exact 1024x1024, <=1 MiB, tEXt edition-date tag, HTML
// banner/date/slate guards, then a byte-identical copy to the graded output dir.

import { copyFileSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const SRC = new URL('./entry.png', import.meta.url);
const OUT = join(process.env.MAKEFUN_OUTPUT_DIR ?? '/output', 'entry.png');

function fail(msg: string): never {
  console.error('guard failed: ' + msg);
  process.exit(1);
}

// HTML date guard: the graded newspaper must be today's edition
const html = readFileSync(new URL('./entry.html', import.meta.url), 'utf8');
if (!/SUNDAY, DECEMBER 6, 2026/.test(html)) fail('entry.html banner is not SUNDAY, DECEMBER 6, 2026');
if (!/THIS PAGE SUMS UP SUNDAY 6 DECEMBER 2026/.test(html)) fail('entry.html DATE CHECK line does not name 6 December 2026');
if (!/ALSO ON DECEMBER 6/.test(html)) fail('entry.html is missing the ALSO ON DECEMBER 6 section');
if (!/WHERE IT HAPPENED/.test(html)) fail('entry.html is missing the WHERE IT HAPPENED map');
if (!/№ 36/.test(html)) fail('entry.html should carry a full 36-item news slate');
if (!/AI-GENERATED NEWSPAPER/.test(html)) fail('entry.html desk row must declare AI generation');

const buf = readFileSync(SRC);
if (buf.length > 1048576) fail(`entry.png is ${buf.length} bytes, over the 1048576-byte cap`);
const magic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (!magic.every((v, i) => buf[i] === v)) fail('entry.png is not a PNG by its first bytes (stale or corrupt file? re-render from entry.html)');

// walk every chunk with CRC verification
let at = 8;
let width = 0, height = 0, ended = false, idatBytes = 0, chunks = 0, editionTag = false;
const table = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
while (at + 12 <= buf.length) {
  const len = ((buf[at]! << 24) | (buf[at + 1]! << 16) | (buf[at + 2]! << 8) | buf[at + 3]!) >>> 0;
  const type = String.fromCharCode(buf[at + 4]!, buf[at + 5]!, buf[at + 6]!, buf[at + 7]!);
  const dataEnd = at + 8 + len;
  if (dataEnd + 4 > buf.length) fail(`chunk ${type} truncated`);
  const storedCrc = ((buf[dataEnd]! << 24) | (buf[dataEnd + 1]! << 16) | (buf[dataEnd + 2]! << 8) | buf[dataEnd + 3]!) >>> 0;
  let crc = 0xffffffff;
  for (let i = at + 4; i < dataEnd; i++) crc = table[(crc ^ buf[i]!) & 0xff]! ^ (crc >>> 8);
  crc = (crc ^ 0xffffffff) >>> 0;
  if (crc !== storedCrc) fail(`chunk ${type} CRC mismatch`);
  chunks++;
  if (type === 'IHDR') {
    const u32 = (o: number) => ((buf[o]! << 24) | (buf[o + 1]! << 16) | (buf[o + 2]! << 8) | buf[o + 3]!) >>> 0;
    width = u32(at + 8); height = u32(at + 12);
  }
  if (type === 'IDAT') idatBytes += len;
  if (type === 'tEXt') {
    const txt = buf.slice(at + 8, dataEnd).toString('latin1');
    if (txt.includes('make.fun news-image edition') && !txt.includes('6 December 2026')) {
      fail('tEXt edition tag carries the wrong date');
    }
    if (txt.includes('make.fun news-image edition')) editionTag = true;
  }
  if (type === 'IEND') { ended = true; break; }
  at = dataEnd + 4;
}

if (width !== 1024 || height !== 1024) fail(`entry.png declares ${width}x${height}; gate takes at most 1024x1024`);
if (!ended) fail('PNG has no IEND chunk: file is truncated');
if (idatBytes === 0) fail('PNG carries no IDAT image data');
if (!editionTag) fail('PNG missing the make.fun edition tEXt date tag');

const before = createHash('sha256').update(buf).digest('hex');
copyFileSync(SRC, OUT);
const after = createHash('sha256').update(readFileSync(OUT)).digest('hex');
if (before !== after) fail('output bytes differ from source bytes');
if (statSync(OUT).size !== buf.length) fail('output size differs from source size');

console.log(`ok: entry.png ${buf.length} bytes ${width}x${height}, ${chunks} chunks, idat ${idatBytes}B, edition 6 December 2026 (v1: Doha Forum + Houthi escalation + Hasan firing squad heroes, slate 36 items), sha256 ${before.slice(0, 16)}, copied to ${OUT}`);
