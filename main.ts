// THE WORLD IN ONE DAY — Friday 27 November 2026.
// A one-page newspaper summary of the day's world news, drawn entirely in
// code (no assets, no network, no fonts on disk) and written out as a
// deterministic 1024x1024 PNG to /output/entry.png, the name the kit's
// gate reads. Run with: node main.ts
// (MAKEFUN_OUTPUT_DIR stands in for /output outside the grader.)
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const W = 1024;
const H = 1024;
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// ---------------------------------------------------------------- palette
const PAPER: RGBA = [246, 241, 227, 255];
const INK: RGBA = [17, 17, 17, 255];
const RED: RGBA = [163, 30, 30, 255];
const GREY: RGBA = [90, 86, 76, 255];
const WHITE: RGBA = [255, 255, 255, 255];
const PANEL: RGBA = [255, 253, 246, 255];

type RGBA = [number, number, number, number];

// ---------------------------------------------------------------- pixels
const px = new Uint8Array(W * H * 4);

function fill(c: RGBA): void {
  for (let i = 0; i < W * H; i++) {
    px[i * 4] = c[0]; px[i * 4 + 1] = c[1]; px[i * 4 + 2] = c[2]; px[i * 4 + 3] = c[3];
  }
}

function rect(x: number, y: number, w: number, h: number, c: RGBA): void {
  const x0 = Math.max(0, x); const y0 = Math.max(0, y);
  const x1 = Math.min(W, x + w); const y1 = Math.min(H, y + h);
  for (let yy = y0; yy < y1; yy++) {
    for (let xx = x0; xx < x1; xx++) {
      const i = (yy * W + xx) * 4;
      px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = c[3];
    }
  }
}

function frame(x: number, y: number, w: number, h: number, c: RGBA, t: number): void {
  rect(x, y, w, t, c);
  rect(x, y + h - t, w, t, c);
  rect(x, y, t, h, c);
  rect(x + w - t, y, t, h, c);
}

function circle(cx: number, cy: number, r: number, c: RGBA): void {
  for (let yy = -r; yy <= r; yy++) {
    for (let xx = -r; xx <= r; xx++) {
      if (xx * xx + yy * yy <= r * r) {
        const x = cx + xx; const y = cy + yy;
        if (x >= 0 && x < W && y >= 0 && y < H) {
          const i = (y * W + x) * 4;
          px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = c[3];
        }
      }
    }
  }
}

// ------------------------------------------------------- 5x7 bitmap font
// Each glyph is 7 rows of 5 pixels ('#' = ink, '.' = blank). All text is
// rendered in capitals; lowercase input is uppercased by drawText.
const FONT: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '10101', '01010'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '01100', '00100', '01000'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  ';': ['00000', '01100', '01100', '00000', '01100', '00100', '01000'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
  '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  $: ['00100', '01111', '10100', '01110', '00101', '11110', '00100'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '"': ['01010', '01010', '01010', '00000', '00000', '00000', '00000'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  '\u2022': ['00000', '00000', '01100', '01100', '01100', '00000', '00000'],
  '>': ['01000', '00100', '00010', '00001', '00010', '00100', '01000'],
  '<': ['00010', '00100', '01000', '10000', '01000', '00100', '00010'],
};

function textWidth(s: string, scale: number): number {
  return s.length * 6 * scale - scale;
}

function drawText(x: number, y: number, s: string, scale: number, c: RGBA): void {
  const up = s.toUpperCase();
  for (let ci = 0; ci < up.length; ci++) {
    const glyph = FONT[up[ci]] ?? FONT[' '];
    const ox = x + ci * 6 * scale;
    for (let r = 0; r < 7; r++) {
      for (let col = 0; col < 5; col++) {
        if (glyph[r][col] === '1') {
          rect(ox + col * scale, y + r * scale, scale, scale, c);
        }
      }
    }
  }
}

function drawTextCentered(cx: number, y: number, s: string, scale: number, c: RGBA): void {
  drawText(cx - Math.floor(textWidth(s, scale) / 2), y, s, scale, c);
}

// Greedy word wrap; a word longer than the line is hard-split.
function wrapText(s: string, maxWidth: number, scale: number): string[] {
  const charW = 6 * scale;
  const maxChars = Math.max(1, Math.floor((maxWidth + scale) / charW));
  const words = s.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const word of words) {
    let w = word;
    while (textWidth(w, scale) > maxWidth) {
      const take = w.slice(0, maxChars);
      if (cur) { lines.push(cur); cur = ''; }
      lines.push(take);
      w = w.slice(maxChars);
    }
    if (!cur) { cur = w; continue; }
    if (textWidth(cur + ' ' + w, scale) <= maxWidth) cur = cur + ' ' + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawPara(x: number, y: number, s: string, maxWidth: number, scale: number, c: RGBA, leading: number): number {
  const lines = wrapText(s, maxWidth, scale);
  for (let i = 0; i < lines.length; i++) {
    drawText(x, y + i * (7 * scale + leading), lines[i], scale, c);
  }
  return y + lines.length * (7 * scale + leading);
}

// ------------------------------------------------------------- PNG encode
const CRC_TABLE: number[] = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}

function encodePNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 4));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 4)] = 0; // filter: none
    raw.set(px.subarray(y * W * 4, (y + 1) * W * 4), y * (1 + W * 4) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type RGBA
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ------------------------------------------------------------------ layout
const M = 24;            // outer margin
const IW = W - 2 * M;    // inner width = 976

fill(PAPER);

// ---- masthead
drawTextCentered(W / 2, 26, 'THE WORLD IN ONE DAY', 7, INK);
rect(M, 92, IW, 3, INK);
rect(M, 98, IW, 1, INK);

// ---- dateline band
rect(M, 106, IW, 36, INK);
drawTextCentered(W / 2, 116, 'FRIDAY 27 NOVEMBER 2026', 3, WHITE);

// ---- lead panel: Russia's overnight drone assault on Ukraine
const LX = M, LY = 152, LW = 600, LH = 380;
rect(LX, LY, LW, LH, PANEL);
frame(LX, LY, LW, LH, INK, 2);
drawText(LX + 16, LY + 14, 'LEAD STORY', 2, RED);
rect(LX + 16, LY + 34, 120, 3, RED);
let y = drawPara(LX + 16, LY + 48, "RUSSIA'S OVERNIGHT DRONE ASSAULT ON UKRAINE", LW - 32, 5, INK, 8);
y += 6;
y = drawPara(
  LX + 16, y,
  'Russia launched an overnight drone assault on Ukraine: 155 drones, including 83 jet-powered Shaheds. Defences downed 110, but 27 locations were hit and one person was killed in Zaporizhzhia. Estonia scrambled NATO jets.',
  LW - 32, 2, INK, 5,
);
// stat boxes
const stats: [string, string][] = [
  ['155', 'DRONES'],
  ['83', 'JET SHAHEDS'],
  ['110', 'DOWNED'],
  ['27', 'SITES HIT'],
];
const bw = Math.floor((LW - 32 - 3 * 8) / 4);
for (let i = 0; i < stats.length; i++) {
  const bx = LX + 16 + i * (bw + 8);
  const by = LY + LH - 92;
  rect(bx, by, bw, 76, INK);
  drawTextCentered(bx + bw / 2, by + 10, stats[i][0], 4, WHITE);
  drawTextCentered(bx + bw / 2, by + 48, stats[i][1], 2, WHITE);
}

// ---- right column: two panels
// A panel is a black header bar (sized to its wrapped title), body text,
// and an optional big-number foot that fills the panel's lower half.
function panel(x: number, y0: number, w: number, h: number, title: string, body: string, foot?: { big: string; label: string; note?: string }): void {
  rect(x, y0, w, h, PANEL);
  frame(x, y0, w, h, INK, 2);
  const titleLines = wrapText(title, w - 24, 2);
  const headerH = 12 + titleLines.length * 16 + 6;
  rect(x + 2, y0 + 2, w - 4, headerH, INK);
  for (let i = 0; i < titleLines.length; i++) {
    drawText(x + 12, y0 + 10 + i * 16, titleLines[i], 2, WHITE);
  }
  drawPara(x + 12, y0 + headerH + 14, body, w - 24, 2, INK, 5);
  if (foot) {
    drawText(x + 12, y0 + h - 92, foot.big, 4, RED);
    drawText(x + 12, y0 + h - 58, foot.label, 2, INK);
    if (foot.note) drawPara(x + 12, y0 + h - 38, foot.note, w - 24, 2, GREY, 4);
  }
}

const RX = LX + LW + 16, RW = W - M - RX;
panel(RX, LY, RW, 186, 'EU BUDGET TALKS FAIL',
  "Budget talks collapse after more than 12 hours. 24 states backed the EUR 45bn Ukraine loan, but no final decision until December.");
panel(RX, LY + 194, RW, 186, 'HOUTHI STRIKE ON ARAMCO',
  "Missiles strike Aramco's Jazan refinery, killing one worker. Brent crude trades near $97.71 a barrel.");

// ---- bottom row: four panels
const BY = LY + LH + 16, BH = 280;
const bTitles = [
  'NEW ZEALAND HUNG PARLIAMENT',
  'CONGO EBOLA OUTBREAK',
  'US THANKSGIVING STORM',
  'GAZA STRIKES KILL 10',
];
const bBodies = [
  'No party wins a majority: 65 of 130 seats. The Opportunity Party holds the balance as kingmaker.',
  'Outbreak reaches 12,021 cases and 5,904 deaths.',
  "Macy's 100th parade postponed as the storm leaves 800,000+ without power.",
  'Strikes kill 10, including Hamas official Khaled Abu Nada.',
];
const bFeet = [
  { big: '65/130', label: 'SEATS, ONE SHORT' },
  { big: '12,021', label: 'CASES', note: '5,904 DEATHS' },
  { big: '800,000+', label: 'WITHOUT POWER' },
  { big: '10', label: 'KILLED', note: '3RD SENIOR FIGURE SINCE TUESDAY' },
];
for (let i = 0; i < 4; i++) {
  const bx = M + i * (238 + 8);
  panel(bx, BY, 238, BH, bTitles[i], bBodies[i], bFeet[i]);
}

// ---- ticker strip
const TY = BY + BH + 14, TH = 106;
rect(M, TY, IW, TH, INK);
const ticker: string[] = [
  'BRENT $97.71  \u2022  GOLD $3,565  \u2022  CHINA STOCKS: BIGGEST RISE IN 2 YEARS',
  'TRUMP SOFTENS NATO STATEMENT  \u2022  NORTH KOREA HALTS AID TO RUSSIA',
  'DE COS NEXT ECB PRESIDENT  \u2022  SPAIN SNAP ELECTION SUNDAY',
  'DUTERTE ICC TRIAL OPENS MONDAY  \u2022  KARACHI COLLAPSE TOLL 7',
  'ERDOGAN APPROVES MECCA DEFENCE PACT',
];
for (let i = 0; i < ticker.length; i++) {
  drawText(M + 14, TY + 10 + i * 19, ticker[i], 2, WHITE);
}

// ---- footer
drawTextCentered(W / 2, TY + TH + 14, 'ONE PAGE  \u2022  ONE DAY  \u2022  THE WORLD', 2, GREY);

// ------------------------------------------------------------------ write
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'entry.png'), encodePNG());
