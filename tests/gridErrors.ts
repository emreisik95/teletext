import { isOnAir } from "@/lib/pages/directory";
import { FIRST_ROW, LAST_ROW } from "@/lib/teletext/builder";
import { hasGlyph, isMosaic } from "@/lib/teletext/font";
import { GRID_COLS, Span, TeletextPage } from "@/types/teletext";

function needsControlCode(before: Span, after: Span): boolean {
  return (
    before.fg !== after.fg ||
    Boolean(before.flash) !== Boolean(after.flash) ||
    isMosaic(before.text) !== isMosaic(after.text)
  );
}

/** Everything about a page that a real teletext decoder could not show. */
export function gridErrors(page: TeletextPage): string[] {
  const errors: string[] = [];
  const report = (message: string) => errors.push(`${page.number}: ${message}`);

  if (page.subpages.length === 0) report("has no subpages");
  for (const { rows, links } of page.subpages) {
    const used = new Set(rows.map(({ row }) => row));
    for (const { row, spans } of rows) {
      if (row < FIRST_ROW || row > LAST_ROW) report(`row ${row} is outside the page`);
      if (spans.some((span) => span.double) && used.has(row + 1)) {
        report(`row ${row + 1} is covered by a double height row`);
      }
      // Blank spans only paint the background.
      const visible = spans.filter((span) => span.text.trim()).sort((a, b) => a.col - b.col);
      visible.forEach((span, index) => {
        const end = span.col + Array.from(span.text).length;
        if (span.col < 1 || end > GRID_COLS) report(`"${span.text}" leaves row ${row}`);
        for (const char of span.text) {
          if (!hasGlyph(char) && !isMosaic(char)) report(`no glyph for "${char}" in row ${row}`);
        }
        const next = visible[index + 1];
        if (next && next.col < end + (needsControlCode(span, next) ? 1 : 0)) {
          report(`no room for a control code before "${next.text}" in row ${row}`);
        }
      });
    }
    for (const link of links) {
      if (!isOnAir(link.page)) report(`link to ${link.page}, which is not on air`);
      if (link.col < 0 || link.col + link.width > GRID_COLS) report(`link to ${link.page} leaves the grid`);
    }
  }

  if (page.fastText.length !== 4) report(`has ${page.fastText.length} FastText links`);
  for (const link of page.fastText) {
    if (!isOnAir(link.page)) report(`FastText link to ${link.page}, which is not on air`);
  }
  return errors;
}
