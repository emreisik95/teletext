/**
 * Teletext character generator, modelled on the Mullard SAA5050 family.
 *
 * Alphanumeric glyphs are 5x9 dot patterns inside a 6x10 cell. The chip
 * doubles that to 12x20 and "rounds" diagonals by adding half dots, which is
 * what gives teletext its recognisable letter shapes. Mosaic characters are
 * 2x3 blocks that fill the whole cell.
 */

export const CELL_W = 12;
export const CELL_H = 20;

const DOT_COLS = 5;
const DOT_ROWS = 10;

/**
 * One base-32 digit (0-9, A-V) per dot row, most significant bit on the left.
 * Rows 1-7 hold capitals, rows 8-9 descenders; missing rows are blank. The top
 * row of the cell is only used by accented capitals, whose pattern starts with
 * "^".
 */
const GLYPHS: Record<string, string> = {
  " ": "0",
  "!": "4444404",
  '"': "AAA",
  "#": "AAVAVAA",
  $: "FKKE55U",
  "%": "OP248J3",
  "&": "8KK8LID",
  "'": "444",
  "(": "2488842",
  ")": "8422248",
  "*": "4LE4EL4",
  "+": "044V44",
  ",": "00000448",
  "-": "000E",
  ".": "0000004",
  "/": "01248G",
  "0": "4AHHHA4",
  "1": "4C4444E",
  "2": "EH168GV",
  "3": "V1261HE",
  "4": "26AIV22",
  "5": "VGU11HE",
  "6": "68GUHHE",
  "7": "V124888",
  "8": "EHHEHHE",
  "9": "EHHF12C",
  ":": "0040004",
  ";": "00400448",
  "<": "248G842",
  "=": "00V0V",
  ">": "8421248",
  "?": "EH24404",
  "@": "EHNLNGE",
  A: "4AHHVHH",
  B: "UHHUHHU",
  C: "EHGGGHE",
  D: "UHHHHHU",
  E: "VGGUGGV",
  F: "VGGUGGG",
  G: "EHGGJHF",
  H: "HHHVHHH",
  I: "E44444E",
  J: "11111HE",
  K: "HIKOKIH",
  L: "GGGGGGV",
  M: "HRLLHHH",
  N: "HHPLJHH",
  O: "EHHHHHE",
  P: "UHHUGGG",
  Q: "EHHHLID",
  R: "UHHUKIH",
  S: "EHGE1HE",
  T: "V444444",
  U: "HHHHHHE",
  V: "HHHAA44",
  W: "HHHLLLA",
  X: "HHA4AHH",
  Y: "HHA4444",
  Z: "V1248GV",
  a: "00E1FHF",
  b: "GGUHHHU",
  c: "00FGGGF",
  d: "11FHHHF",
  e: "00EHVGE",
  f: "244E444",
  g: "00FHHHF1E",
  h: "GGUHHHH",
  i: "40C444E",
  j: "404444448",
  k: "889ACA9",
  l: "C44444E",
  m: "00QLLLL",
  n: "00UHHHH",
  o: "00EHHHE",
  p: "00UHHHUGG",
  q: "00FHHHF11",
  r: "00BC888",
  s: "00FGE1U",
  t: "44E4442",
  u: "00HHHHF",
  v: "00HHAA4",
  w: "00HHLLA",
  x: "00HA4AH",
  y: "00HHHHF1E",
  z: "00V248V",

  // Turkish national option
  Ç: "EHGGGHE48",
  Ğ: "^A4FGGJHF",
  İ: "^40E4444E",
  Ö: "^A0EHHHHE",
  Ş: "EHGE1HE48",
  Ü: "^A0HHHHHE",
  ç: "00FGGGF48",
  ğ: "A4FHHHF1E",
  ı: "00C444E",
  ö: "A0EHHHE",
  ş: "00FGE1U48",
  ü: "A0HHHHF",
  Â: "4A0EHVH",
  â: "4AE1FHF",
  î: "4AC444E",
  û: "4AHHHHF",
  é: "24EHVGE",

  // Symbols found in the teletext G0/G2 sets
  "£": "698S88V",
  "°": "CIIC",
  "←": "048V84",
  "→": "042V24",
  "↑": "04EL44",
  "↓": "044LE4",
  "―": "000V",
  "‖": "AAAAAAA",
  "♪": "4654CS8",
  "▶": "0GOSOG",
};

/** Typographic characters that news feeds use but teletext never had. */
const SUBSTITUTES: Record<string, string> = {
  "“": '"',
  "”": '"',
  "„": '"',
  "«": '"',
  "»": '"',
  "‘": "'",
  "’": "'",
  "`": "'",
  "´": "'",
  "–": "-",
  "—": "-",
  "‑": "-",
  "−": "-",
  "…": "...",
  "•": "*",
  "·": ".",
  "|": "‖",
  // Windows-1252 punctuation that some feeds leave undecoded.
  "\u0085": "...",
  "\u0091": "'",
  "\u0092": "'",
  "\u0093": '"',
  "\u0094": '"',
  "\u0096": "-",
  "\u0097": "-",
  "\u00a0": " ",
  "\u200b": "",
  "\ufeff": "",
  "€": "EUR",
  "₺": "TL",
  "[": "(",
  "]": ")",
  "{": "(",
  "}": ")",
  _: "-",
  "~": "-",
};

/** Rewrites text so that every remaining character has a glyph. */
export function toTeletextCharset(text: string): string {
  let out = "";
  for (const char of text.normalize("NFC")) {
    if (char in GLYPHS) {
      out += char;
    } else if (char in SUBSTITUTES) {
      out += SUBSTITUTES[char];
    } else if (/\s/.test(char)) {
      out += " ";
    } else {
      const base = char.normalize("NFD")[0];
      if (base in GLYPHS) out += base;
    }
  }
  return out;
}

export function hasGlyph(char: string): boolean {
  return char in GLYPHS;
}

function dotRows(char: string): number[] {
  const glyph = GLYPHS[char] ?? GLYPHS["?"];
  const pattern = glyph[0] === "^" ? glyph.slice(1) : `0${glyph}`;
  return Array.from({ length: DOT_ROWS }, (_, row) =>
    row < pattern.length ? parseInt(pattern[row], 32) : 0,
  );
}

const glyphCache = new Map<string, Uint8Array>();

/** 12x20 bitmap (1 = foreground) of a character, with SAA5050 rounding. */
export function glyphBitmap(char: string): Uint8Array {
  const cached = glyphCache.get(char);
  if (cached) return cached;

  const rows = dotRows(char);
  const dot = (x: number, y: number): boolean =>
    x >= 0 &&
    x < DOT_COLS &&
    y >= 0 &&
    y < DOT_ROWS &&
    ((rows[y] >> (DOT_COLS - 1 - x)) & 1) === 1;

  const bitmap = new Uint8Array(CELL_W * CELL_H);
  for (let py = 0; py < CELL_H; py++) {
    for (let px = 0; px < CELL_W; px++) {
      // The leftmost dot column of the cell stays empty.
      const x = (px >> 1) - 1;
      const y = py >> 1;
      let on = dot(x, y);
      if (!on) {
        const dx = px & 1 ? 1 : -1;
        const dy = py & 1 ? 1 : -1;
        on = dot(x + dx, y) && dot(x, y + dy) && !dot(x + dx, y + dy);
      }
      if (on) bitmap[py * CELL_W + px] = 1;
    }
  }
  glyphCache.set(char, bitmap);
  return bitmap;
}

const mosaicCache = new Map<number, Uint8Array>();

/**
 * 12x20 bitmap of a 2x3 mosaic. Bits 0-5 are top-left, top-right, middle-left,
 * middle-right, bottom-left, bottom-right. Separated mosaics leave a gap on
 * the left and bottom edge of each block, as the chip does.
 */
export function mosaicBitmap(pattern: number, separated = false): Uint8Array {
  const key = (pattern & 63) | (separated ? 64 : 0);
  const cached = mosaicCache.get(key);
  if (cached) return cached;

  const bitmap = new Uint8Array(CELL_W * CELL_H);
  for (let py = 0; py < CELL_H; py++) {
    const band = py < 6 ? 0 : py < 14 ? 1 : 2;
    const bandEnd = band === 0 ? 6 : band === 1 ? 14 : 20;
    for (let px = 0; px < CELL_W; px++) {
      const side = px < CELL_W / 2 ? 0 : 1;
      if (((pattern >> (band * 2 + side)) & 1) === 0) continue;
      if (separated && (px % 6 < 2 || py >= bandEnd - 2)) continue;
      bitmap[py * CELL_W + px] = 1;
    }
  }
  mosaicCache.set(key, bitmap);
  return bitmap;
}

/** Mosaics travel inside strings as private use characters: base + pattern. */
export const MOSAIC_BASE = 0xe000;
/** Patterns from here on are drawn as separated mosaics. */
export const SEPARATED_MOSAIC_BASE = MOSAIC_BASE + 64;

/** True when a text consists of mosaics rather than readable characters. */
export function isMosaic(text: string): boolean {
  return /[\ue000-\ue07f]/.test(text);
}

/** Packs a dot grid into mosaic characters, two dots wide and three high. */
export function dotsToMosaic(
  width: number,
  height: number,
  isSet: (x: number, y: number) => boolean,
): string[] {
  const lines: string[] = [];
  for (let y = 0; y < height; y += 3) {
    let line = "";
    for (let x = 0; x < width; x += 2) {
      let pattern = 0;
      for (let bit = 0; bit < 6; bit++) {
        if (isSet(x + (bit & 1), y + (bit >> 1))) pattern |= 1 << bit;
      }
      line += pattern === 0 ? " " : String.fromCharCode(MOSAIC_BASE + pattern);
    }
    lines.push(line);
  }
  return lines;
}

/** Draws a title with mosaics; every letter is three cells wide and high. */
export function bannerMosaic(title: string): string[] {
  const letters = Array.from(toTeletextCharset(title), dotRows);
  // Nine mosaic dots for ten dot rows: drop the top one if only tails need room.
  const hasAccent = letters.some((rows) => rows[0] !== 0);
  const hasTail = letters.some((rows) => rows[8] !== 0 || rows[9] !== 0);
  const skip = hasTail && !hasAccent ? 1 : 0;
  return dotsToMosaic(letters.length * 6, 9, (x, y) => {
    const row = y + skip;
    const column = x % 6;
    if (column >= DOT_COLS) return false;
    return ((letters[Math.floor(x / 6)][row] >> (DOT_COLS - 1 - column)) & 1) === 1;
  });
}
