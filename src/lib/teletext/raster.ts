import { FASTTEXT_COLORS, FastTextLink, GRID_COLS, GRID_ROWS, Span, TeletextColor } from "@/types/teletext";
import {
  CELL_H,
  CELL_W,
  glyphBitmap,
  MOSAIC_BASE,
  mosaicBitmap,
  SEPARATED_MOSAIC_BASE,
  toTeletextCharset,
} from "./font";
import { clockSeconds, shortDate, shortWeekday } from "./time";

export const TEXT_W = GRID_COLS * CELL_W;
export const TEXT_H = GRID_ROWS * CELL_H;

const RGB: Record<TeletextColor, readonly [number, number, number]> = {
  black: [0, 0, 0],
  red: [255, 0, 0],
  green: [0, 255, 0],
  yellow: [255, 255, 0],
  blue: [0, 0, 255],
  magenta: [255, 0, 255],
  cyan: [0, 255, 255],
  white: [255, 255, 255],
};

function bitmapOf(char: string): Uint8Array {
  const code = char.charCodeAt(0);
  if (code >= SEPARATED_MOSAIC_BASE && code < SEPARATED_MOSAIC_BASE + 64) {
    return mosaicBitmap(code - SEPARATED_MOSAIC_BASE, true);
  }
  if (code >= MOSAIC_BASE && code < SEPARATED_MOSAIC_BASE) return mosaicBitmap(code - MOSAIC_BASE);
  return glyphBitmap(char);
}

export function createFrame(): Uint8Array {
  const pixels = new Uint8Array(TEXT_W * TEXT_H * 4);
  clearFrame(pixels);
  return pixels;
}

export function clearFrame(pixels: Uint8Array): void {
  pixels.fill(0);
  for (let i = 3; i < pixels.length; i += 4) pixels[i] = 255;
}

/** Draws one row of spans; flashing text is left out while `flashOn` is false. */
export function drawRow(pixels: Uint8Array, row: number, spans: Span[], flashOn = true): void {
  for (const span of spans) {
    const fg = RGB[span.fg];
    const bg = RGB[span.bg];
    const height = span.double ? 2 : 1;
    let col = span.col;
    for (const char of span.text) {
      if (col >= GRID_COLS) break;
      const bitmap = bitmapOf(char);
      const visible = !span.flash || flashOn;
      for (let y = 0; y < CELL_H * height && row * CELL_H + y < TEXT_H; y++) {
        const source = Math.floor(y / height) * CELL_W;
        let target = ((row * CELL_H + y) * TEXT_W + col * CELL_W) * 4;
        for (let x = 0; x < CELL_W; x++, target += 4) {
          const color = visible && bitmap[source + x] ? fg : bg;
          pixels[target] = color[0];
          pixels[target + 1] = color[1];
          pixels[target + 2] = color[2];
        }
      }
      col += 1;
    }
  }
}

export interface HeaderState {
  /** What the viewer has keyed in, for example "P1--" or "P101". */
  request: string;
  /** Page number passing by in the broadcast. */
  carousel: number;
  searching: boolean;
  now: Date;
}

/** Row 0: the request on the left, the broadcaster's rolling header after it. */
export function headerSpans({ request, carousel, searching, now }: HeaderState): Span[] {
  const color = (normal: TeletextColor): TeletextColor => (searching ? "green" : normal);
  return [
    { col: 1, text: request, fg: "white", bg: "black" },
    { col: 8, text: "TELEGÜN", fg: color("yellow"), bg: "black" },
    { col: 16, text: String(carousel), fg: color("white"), bg: "black" },
    {
      col: 20,
      text: toTeletextCharset(`${shortWeekday(now)} ${shortDate(now)}`).slice(0, 10),
      fg: color("cyan"),
      bg: "black",
    },
    { col: 31, text: clockSeconds(now), fg: color("yellow"), bg: "black" },
  ];
}

export const FASTTEXT_ROW = GRID_ROWS - 1;
export const FASTTEXT_WIDTH = GRID_COLS / FASTTEXT_COLORS.length;

export function fastTextSpans(links: FastTextLink[]): Span[] {
  return links.slice(0, FASTTEXT_COLORS.length).map((link, index) => ({
    col: index * FASTTEXT_WIDTH + 1,
    text: toTeletextCharset(link.label).slice(0, FASTTEXT_WIDTH - 1),
    fg: FASTTEXT_COLORS[index],
    bg: "black",
  }));
}
