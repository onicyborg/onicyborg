// Font loading and text measurement without dependencies.
// Advance widths come from the WOFF (zlib) files; the WOFF2 files are embedded in the SVGs.
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const FONT_DIR = new URL('../assets/fonts/', import.meta.url);

export const FONTS = {
  display: { family: 'SG', file: 'space-grotesk-latin-700-normal', weight: 700 },
  displayMedium: { family: 'SGM', file: 'space-grotesk-latin-500-normal', weight: 500 },
  mono: { family: 'JBM', file: 'jetbrains-mono-latin-500-normal', weight: 500 },
  monoBold: { family: 'JBMB', file: 'jetbrains-mono-latin-700-normal', weight: 700 },
};

const metricsCache = new Map();
const base64Cache = new Map();

function readWoffTables(buffer) {
  const numTables = buffer.readUInt16BE(12);
  const tables = {};
  for (let i = 0; i < numTables; i++) {
    const at = 44 + i * 20;
    const tag = buffer.toString('latin1', at, at + 4);
    const offset = buffer.readUInt32BE(at + 4);
    const compLength = buffer.readUInt32BE(at + 8);
    const origLength = buffer.readUInt32BE(at + 12);
    const raw = buffer.subarray(offset, offset + compLength);
    tables[tag] = compLength < origLength ? inflateSync(raw) : raw;
  }
  return tables;
}

function readCmap(cmap) {
  const map = new Map();
  const count = cmap.readUInt16BE(2);
  let best = null;
  for (let i = 0; i < count; i++) {
    const platform = cmap.readUInt16BE(4 + i * 8);
    const encoding = cmap.readUInt16BE(6 + i * 8);
    const offset = cmap.readUInt32BE(8 + i * 8);
    const format = cmap.readUInt16BE(offset);
    if (platform === 3 && (encoding === 1 || encoding === 10) && (format === 4 || format === 12)) {
      if (!best || format === 12) best = offset;
    }
  }
  if (best === null) throw new Error('No unicode cmap');
  const format = cmap.readUInt16BE(best);
  if (format === 12) {
    const groups = cmap.readUInt32BE(best + 12);
    for (let g = 0; g < groups; g++) {
      const at = best + 16 + g * 12;
      const start = cmap.readUInt32BE(at);
      const end = cmap.readUInt32BE(at + 4);
      const glyph = cmap.readUInt32BE(at + 8);
      for (let c = start; c <= end && c < 0x3000; c++) map.set(c, glyph + c - start);
    }
    return map;
  }
  const segX2 = cmap.readUInt16BE(best + 6);
  const ends = best + 14;
  const starts = ends + segX2 + 2;
  const deltas = starts + segX2;
  const rangeOffsets = deltas + segX2;
  for (let s = 0; s < segX2 / 2; s++) {
    const end = cmap.readUInt16BE(ends + s * 2);
    const start = cmap.readUInt16BE(starts + s * 2);
    const delta = cmap.readInt16BE(deltas + s * 2);
    const rangeOffset = cmap.readUInt16BE(rangeOffsets + s * 2);
    for (let c = start; c <= end && c !== 0xffff; c++) {
      let glyph;
      if (rangeOffset === 0) glyph = (c + delta) & 0xffff;
      else {
        const at = rangeOffsets + s * 2 + rangeOffset + (c - start) * 2;
        glyph = cmap.readUInt16BE(at);
        if (glyph) glyph = (glyph + delta) & 0xffff;
      }
      if (glyph) map.set(c, glyph);
    }
  }
  return map;
}

function metrics(font) {
  if (metricsCache.has(font.file)) return metricsCache.get(font.file);
  const tables = readWoffTables(readFileSync(new URL(font.file + '.woff', FONT_DIR)));
  const unitsPerEm = tables.head.readUInt16BE(18);
  const hMetrics = tables.hhea.readUInt16BE(34);
  const advances = [];
  for (let i = 0; i < hMetrics; i++) advances.push(tables.hmtx.readUInt16BE(i * 4));
  const result = { unitsPerEm, advances, cmap: readCmap(tables.cmap) };
  metricsCache.set(font.file, result);
  return result;
}

/** Width of `text` in px at `size`, with optional letter-spacing in px. */
export function measure(text, font, size, letterSpacing = 0) {
  const m = metrics(font);
  let units = 0;
  for (const char of String(text)) {
    const glyph = m.cmap.get(char.codePointAt(0)) ?? 0;
    units += m.advances[Math.min(glyph, m.advances.length - 1)];
  }
  return (units / m.unitsPerEm) * size + letterSpacing * [...String(text)].length;
}

/** Truncates text with an ellipsis so it fits in `max` px. */
export function fit(text, font, size, max, letterSpacing = 0) {
  if (measure(text, font, size, letterSpacing) <= max) return text;
  let out = String(text);
  while (out.length > 1 && measure(out + '…', font, size, letterSpacing) > max) out = out.slice(0, -1);
  return out.trimEnd() + '…';
}

/** Greedy word wrap into at most `lines` lines that fit in `max` px. */
export function wrap(text, font, size, max, lines = 2) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const out = [];
  let current = '';
  for (const word of words) {
    const next = current ? current + ' ' + word : word;
    if (measure(next, font, size) <= max || !current) current = next;
    else {
      out.push(current);
      current = word;
    }
  }
  if (current) out.push(current);
  if (out.length > lines) {
    const kept = out.slice(0, lines);
    kept[lines - 1] = fit(out.slice(lines - 1).join(' '), font, size, max);
    return kept;
  }
  return out;
}

export function fontFace(font) {
  if (!base64Cache.has(font.file)) {
    base64Cache.set(font.file, readFileSync(new URL(font.file + '.woff2', FONT_DIR)).toString('base64'));
  }
  return `@font-face{font-family:${font.family};font-weight:${font.weight};src:url(data:font/woff2;base64,${base64Cache.get(font.file)}) format('woff2')}`;
}
