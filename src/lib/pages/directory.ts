import type { NewsCategory } from "@/lib/data/news";
import type { TeletextColor } from "@/types/teletext";

export const HOME_PAGE = 100;
export const HELP_PAGE = 899;

/** A headline list and the block of pages that carries its articles. */
export interface NewsSection {
  page: number;
  category: NewsCategory;
  title: string;
  firstArticle: number;
  articles: number;
  fg: TeletextColor;
  bg: TeletextColor;
}

export const NEWS_SECTIONS: NewsSection[] = [
  { page: 101, category: "gundem", title: "GÜNDEM", firstArticle: 131, articles: 9, fg: "yellow", bg: "red" },
  { page: 102, category: "turkiye", title: "TÜRKİYE", firstArticle: 141, articles: 9, fg: "white", bg: "red" },
  { page: 110, category: "dunya", title: "DÜNYA", firstArticle: 111, articles: 9, fg: "yellow", bg: "blue" },
  { page: 120, category: "ekonomi", title: "EKONOMİ", firstArticle: 121, articles: 9, fg: "green", bg: "blue" },
  { page: 150, category: "teknoloji", title: "TEKNOLOJİ", firstArticle: 151, articles: 9, fg: "cyan", bg: "blue" },
  { page: 160, category: "yasam", title: "YAŞAM", firstArticle: 161, articles: 9, fg: "white", bg: "magenta" },
  { page: 301, category: "spor", title: "SPOR", firstArticle: 302, articles: 8, fg: "blue", bg: "green" },
  { page: 360, category: "kultur", title: "KÜLTÜR", firstArticle: 361, articles: 9, fg: "yellow", bg: "magenta" },
  { page: 405, category: "egitim", title: "EĞİTİM", firstArticle: 410, articles: 9, fg: "blue", bg: "cyan" },
];

const OTHER_PAGES = [
  HOME_PAGE,
  180, 181, 182,
  300, 310, 311, 312, 315, 330, 331, 340, 350, 351,
  400, 401, 402, 403, 406,
  700, 701, 702, 703, 704, 705, 706, 707, 708, 709, 710,
  800, 801, 802, 803, 804, 805,
  HELP_PAGE,
];

/** Every page in the broadcast carousel, in transmission order. */
export const ON_AIR: readonly number[] = [
  ...OTHER_PAGES,
  ...NEWS_SECTIONS.flatMap((section) => [
    section.page,
    ...Array.from({ length: section.articles }, (_, index) => section.firstArticle + index),
  ]),
].sort((a, b) => a - b);

export function isOnAir(page: number): boolean {
  return ON_AIR.includes(page);
}

/** Page number in a path such as "/101", or null when there is none. */
export function parsePageNumber(value: string): number | null {
  const match = /^\/?([1-8]\d{2})$/.exec(value);
  return match ? Number(match[1]) : null;
}

export function neighbourPage(page: number, step: 1 | -1): number {
  if (step === 1) return ON_AIR.find((candidate) => candidate > page) ?? ON_AIR[0];
  return ON_AIR.findLast((candidate) => candidate < page) ?? ON_AIR[ON_AIR.length - 1];
}
