import type { NewsItem } from "@/lib/data/news";
import { definePage, fitText, LAST_ROW, SubpageBuilder, wrapText } from "@/lib/teletext/builder";
import { clockTime, shortDate } from "@/lib/teletext/time";
import type { FastTextLink, TeletextPage } from "@/types/teletext";
import { HOME_PAGE, NewsSection } from "./directory";
import { unavailable } from "./shared";

const TEXT_WIDTH = 38;
const HEADLINE_WIDTH = 33;
const FIRST_TEXT_ROW = 5;

const HOME_LINK: FastTextLink = { label: "Ana sayfa", page: HOME_PAGE };

export function newsListPage(section: NewsSection, items: NewsItem[]): TeletextPage {
  const page = new SubpageBuilder().banner(1, section.title, section.fg, section.bg);

  if (items.length === 0) unavailable(page);
  items.slice(0, section.articles).forEach((item, index) => {
    const row = FIRST_TEXT_ROW + index * 2;
    const number = section.firstArticle + index;
    const color = index % 2 === 0 ? "white" : "cyan";
    const [first, ...more] = wrapText(item.title, HEADLINE_WIDTH);
    page.line(row, [
      { text: first, fg: color, col: 1 },
      { text: String(number), fg: "yellow", col: 36 },
    ]);
    page.link(row, 1, 38, number, `${number} ${item.title}`);
    if (more.length > 0) page.text(row + 1, fitText(more.join(" "), HEADLINE_WIDTH), color);
  });
  if (items.length > 0) page.text(LAST_ROW, "Haber için sayfa numarasını tuşlayın", "green");

  return definePage(section.page, section.title, page, [
    HOME_LINK,
    { label: "İlk haber", page: section.firstArticle },
    section.page < 300 ? { label: "Ekonomi", page: 120 } : { label: "Gündem", page: 101 },
    section.page < 300 ? { label: "Spor", page: 300 } : { label: "Hava", page: 180 },
  ]);
}

export function newsArticlePage(
  section: NewsSection,
  items: NewsItem[],
  index: number,
): TeletextPage {
  const number = section.firstArticle + index;
  const count = Math.min(items.length, section.articles);
  const item = items[index];
  const fastText: FastTextLink[] = [
    { label: "Liste", page: section.page },
    { label: "Sonraki", page: section.firstArticle + (index + 1 < count ? index + 1 : 0) },
    { label: "Önceki", page: section.firstArticle + (index > 0 ? index - 1 : Math.max(0, count - 1)) },
    HOME_LINK,
  ];

  if (!item) {
    const page = new SubpageBuilder().banner(1, section.title, section.fg, section.bg);
    if (count === 0) unavailable(page);
    else {
      page.center(11, "Bu sayfada şu an haber yok", "yellow");
      page.center(13, `Haber listesi: ${section.page}`, "cyan");
    }
    return definePage(number, section.title, page, fastText);
  }

  const titleLines = wrapText(item.title, TEXT_WIDTH - 1);
  const isShort = titleLines.length <= 2;
  const titleRows = isShort ? titleLines.length * 2 : Math.min(titleLines.length, 4);
  const firstBodyRow = FIRST_TEXT_ROW + titleRows + 1;
  // The last row is for the source; the row above it stays empty.
  const firstCapacity = LAST_ROW - 1 - firstBodyRow;
  const nextBodyRow = FIRST_TEXT_ROW + 2;
  const nextCapacity = LAST_ROW - 1 - nextBodyRow;

  const body = wrapText(item.summary, TEXT_WIDTH);
  const chunks = [body.slice(0, firstCapacity)];
  for (let start = firstCapacity; start < body.length; start += nextCapacity) {
    chunks.push(body.slice(start, start + nextCapacity));
  }

  const published = item.publishedAt ? new Date(item.publishedAt) : null;
  const stamp = published ? `${shortDate(published)} ${clockTime(published)}` : "";

  const subpages = chunks.map((lines, part) => {
    const page = new SubpageBuilder().banner(1, section.title, section.fg, section.bg);
    if (chunks.length > 1) page.text(4, `${part + 1}/${chunks.length}`, "white", 36);

    let row = firstBodyRow;
    if (part > 0) {
      page.text(FIRST_TEXT_ROW, titleLines[0], "yellow");
      row = nextBodyRow;
    } else if (isShort) {
      titleLines.forEach((line, i) =>
        page.line(FIRST_TEXT_ROW + i * 2, [{ text: line, fg: "yellow" }], { double: true }),
      );
    } else {
      titleLines.slice(0, 4).forEach((line, i) => page.text(FIRST_TEXT_ROW + i, line, "yellow"));
    }
    lines.forEach((line, i) => page.text(row + i, line));

    return page.line(LAST_ROW, [
      { text: `Kaynak: ${item.source}`, fg: "cyan", col: 1 },
      { text: stamp, fg: "green", col: 27 },
    ]);
  });

  return definePage(number, item.title, subpages, fastText);
}
