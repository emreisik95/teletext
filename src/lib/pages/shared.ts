import { SubpageBuilder } from "@/lib/teletext/builder";

/** Shown when a data source does not answer; never filled with stand-in data. */
export function unavailable(page: SubpageBuilder): SubpageBuilder {
  return page
    .center(10, "YAYIN ALINAMIYOR", "red", { double: true })
    .center(13, "Lütfen biraz sonra yeniden deneyin", "yellow");
}

export function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let start = 0; start < items.length; start += size) {
    chunks.push(items.slice(start, start + size));
  }
  return chunks;
}

/** "1/3" in the top right corner, only when there is more than one subpage. */
export function pageCounter(page: SubpageBuilder, index: number, total: number): SubpageBuilder {
  return total > 1 ? page.text(4, `${index + 1}/${total}`, "white", 36) : page;
}
