import { bannerMosaic, MOSAIC_BASE, toTeletextCharset } from "./font";
import {
  FastTextLink,
  GRID_COLS,
  PageLink,
  Span,
  Subpage,
  TeletextColor,
  TeletextPage,
} from "@/types/teletext";

/** First and last row a page may use; row 0 is the header, row 24 FastText. */
export const FIRST_ROW = 1;
export const LAST_ROW = 23;

export interface Segment {
  text: string;
  fg?: TeletextColor;
  /** Start column. The control codes sit in the cells just before it. */
  col?: number;
  flash?: boolean;
  /** Page this segment leads to. */
  page?: number;
  /** Text already consists of mosaic characters. */
  mosaic?: boolean;
}

interface LineOptions {
  bg?: TeletextColor;
  double?: boolean;
}

/**
 * Builds one teletext subpage.
 *
 * Teletext has no out-of-band styling: a colour, background, flash or height
 * change is a control code that occupies a character cell and shows up as a
 * space. The builder reserves those cells, so pages look the way a real
 * decoder would have shown them.
 */
export class SubpageBuilder {
  private readonly rows = new Map<number, Span[]>();
  private readonly links: PageLink[] = [];
  private readonly doubleRows = new Set<number>();

  line(row: number, segments: Segment[], options: LineOptions = {}): this {
    if (row < FIRST_ROW || row > LAST_ROW) {
      throw new RangeError(`Row ${row} is outside ${FIRST_ROW}-${LAST_ROW}`);
    }
    if (this.doubleRows.has(row - 1) || (options.double && this.rows.has(row + 1))) {
      throw new Error(`Row ${row} collides with a double height row`);
    }
    if (options.double) this.doubleRows.add(row);

    const bg = options.bg ?? "black";
    const spans: Span[] = [];
    let fg: TeletextColor = "white";
    let flashing = false;
    let mosaic = false;
    let cursor = 0;

    if (bg !== "black") {
      // "Alpha colour" + "new background"; the second cell is already filled.
      spans.push({ col: 1, text: " ".repeat(GRID_COLS - 1), fg, bg });
      fg = bg;
      cursor = 2;
    }
    if (options.double) cursor += 1;

    for (const segment of segments) {
      const text = segment.mosaic ? segment.text : toTeletextCharset(segment.text);
      if (!text) continue;
      const wantFg = segment.fg ?? "white";
      const wantMosaic = segment.mosaic ?? false;
      const wantFlash = segment.flash ?? false;

      let codes = 0;
      if (wantFg !== fg || wantMosaic !== mosaic) codes += 1;
      if (wantFlash !== flashing) codes += 1;

      const start = Math.max(cursor + codes, segment.col ?? 0);
      const visible = Array.from(text).slice(0, GRID_COLS - start).join("");
      if (!visible) break;

      const span: Span = { col: start, text: visible, fg: wantFg, bg };
      if (options.double) span.double = true;
      if (wantFlash) span.flash = true;
      spans.push(span);

      const width = Array.from(visible).length;
      if (segment.page !== undefined) {
        this.links.push({
          row,
          col: start,
          width,
          height: options.double ? 2 : 1,
          page: segment.page,
          label: visible.trim(),
        });
      }
      fg = wantFg;
      mosaic = wantMosaic;
      flashing = wantFlash;
      cursor = start + width;
    }

    this.rows.set(row, [...(this.rows.get(row) ?? []), ...spans]);
    return this;
  }

  text(row: number, text: string, fg: TeletextColor = "white", col = 1): this {
    return this.line(row, [{ text, fg, col }]);
  }

  center(row: number, text: string, fg: TeletextColor = "white", options?: LineOptions): this {
    const width = Array.from(toTeletextCharset(text)).length;
    return this.line(
      row,
      [{ text, fg, col: Math.max(1, Math.floor((GRID_COLS - width) / 2)) }],
      options,
    );
  }

  /** A row whose whole width leads to another page. */
  entry(
    row: number,
    page: number,
    label: string,
    colors: { number?: TeletextColor; label?: TeletextColor } = {},
    col = 1,
  ): this {
    const number = String(page);
    this.line(row, [
      { text: number, fg: colors.number ?? "yellow", col },
      { text: label, fg: colors.label ?? "white", col: col + 5 },
    ]);
    const width = Math.min(GRID_COLS - col, 5 + Array.from(toTeletextCharset(label)).length);
    return this.link(row, col, width, page, `${number} ${label}`);
  }

  link(row: number, col: number, width: number, page: number, label: string): this {
    this.links.push({ row, col, width, height: 1, page, label });
    return this;
  }

  /** Thin line made of mosaics, as broadcasters drew their separators. */
  rule(row: number, fg: TeletextColor): this {
    const bar = String.fromCharCode(MOSAIC_BASE + 0b001100);
    return this.line(row, [{ text: bar.repeat(GRID_COLS - 1), fg, col: 1, mosaic: true }]);
  }

  /** Three-row mosaic title on a coloured band. Uses rows `row` to `row + 2`. */
  banner(row: number, title: string, fg: TeletextColor, bg: TeletextColor): this {
    bannerMosaic(title).forEach((text, index) => {
      this.line(row + index, [{ text, fg, col: 4, mosaic: true }], { bg });
    });
    return this;
  }

  isFree(row: number): boolean {
    return row <= LAST_ROW && !this.rows.has(row) && !this.doubleRows.has(row - 1);
  }

  build(): Subpage {
    return {
      rows: [...this.rows.entries()]
        .sort(([a], [b]) => a - b)
        .map(([row, spans]) => ({ row, spans })),
      links: this.links,
    };
  }
}

export function definePage(
  number: number,
  title: string,
  subpages: SubpageBuilder | SubpageBuilder[],
  fastText: FastTextLink[],
): TeletextPage {
  return {
    number,
    title,
    subpages: (Array.isArray(subpages) ? subpages : [subpages]).map((page) => page.build()),
    fastText,
  };
}

/** Breaks text into lines of at most `width` cells, splitting only long words. */
export function wrapText(text: string, width: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (let word of toTeletextCharset(text).split(" ").filter(Boolean)) {
    while (word.length > width) {
      if (line) {
        lines.push(line);
        line = "";
      }
      lines.push(word.slice(0, width));
      word = word.slice(width);
    }
    if (!line) line = word;
    else if (line.length + 1 + word.length <= width) line += ` ${word}`;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Shortens text to `width` cells at a word boundary. */
export function fitText(text: string, width: number): string {
  const clean = toTeletextCharset(text);
  if (clean.length <= width) return clean;
  const cut = clean.slice(0, width - 2);
  // A word that ends exactly at the cut may stay.
  const space = clean[cut.length] === " " ? cut.length : cut.lastIndexOf(" ");
  return `${(space > width / 2 ? cut.slice(0, space) : cut).replace(/[\s,.:;-]+$/, "")}..`;
}
