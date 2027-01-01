import Parser from "rss-parser";

const REVALIDATE_SECONDS = 300;
const TIMEOUT_MS = 6000;
const MAX_ITEMS = 9;
/** Keeps an article within two or three subpages. */
const MAX_SUMMARY_LENGTH = 1100;

export interface NewsItem {
  title: string;
  summary: string;
  source: string;
  /** ISO timestamp, or null when the feed does not say. */
  publishedAt: string | null;
}

interface Feed {
  source: string;
  url: string;
}

const FEEDS = {
  gundem: [
    { source: "NTV", url: "https://www.ntv.com.tr/gundem.rss" },
    { source: "TRT Haber", url: "https://www.trthaber.com/sondakika.rss" },
    { source: "Sabah", url: "https://www.sabah.com.tr/rss/gundem.xml" },
  ],
  turkiye: [
    { source: "NTV", url: "https://www.ntv.com.tr/turkiye.rss" },
    { source: "CNN Türk", url: "https://www.cnnturk.com/feed/rss/turkiye/news" },
  ],
  dunya: [
    { source: "NTV", url: "https://www.ntv.com.tr/dunya.rss" },
    { source: "TRT Haber", url: "https://www.trthaber.com/dunya_articles.rss" },
  ],
  ekonomi: [
    { source: "NTV", url: "https://www.ntv.com.tr/ekonomi.rss" },
    { source: "TRT Haber", url: "https://www.trthaber.com/ekonomi_articles.rss" },
  ],
  teknoloji: [{ source: "NTV", url: "https://www.ntv.com.tr/teknoloji.rss" }],
  yasam: [{ source: "NTV", url: "https://www.ntv.com.tr/yasam.rss" }],
  spor: [
    { source: "TRT Haber", url: "https://www.trthaber.com/spor_articles.rss" },
    { source: "NTV", url: "https://www.ntv.com.tr/sporskor.rss" },
  ],
  kultur: [
    { source: "TRT Haber", url: "https://www.trthaber.com/kultur_sanat_articles.rss" },
    { source: "CNN Türk", url: "https://www.cnnturk.com/feed/rss/kultur-sanat/news" },
  ],
  egitim: [
    { source: "NTV", url: "https://www.ntv.com.tr/egitim.rss" },
    { source: "TRT Haber", url: "https://www.trthaber.com/egitim_articles.rss" },
  ],
} satisfies Record<string, Feed[]>;

export type NewsCategory = keyof typeof FEEDS;

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  rsquo: "'",
  lsquo: "'",
  rdquo: '"',
  ldquo: '"',
  hellip: "...",
  ndash: "-",
  mdash: "-",
  ccedil: "ç",
  Ccedil: "Ç",
  ouml: "ö",
  Ouml: "Ö",
  uuml: "ü",
  Uuml: "Ü",
};

function decodeEntities(text: string): string {
  return text.replace(/&(#x?[\da-f]+|[a-z]+);/gi, (match, name: string) => {
    if (name[0] !== "#") return ENTITIES[name] ?? match;
    const code = /^#x/i.test(name) ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
  });
}

export function cleanText(html: string): string {
  return decodeEntities(html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " "))
    .replace(/\s*Devamı için tıklayınız\.?\s*$/i, "")
    .replace(/\s+\|\s+/g, " - ")
    .replace(/\s+/g, " ")
    .trim();
}

function shorten(text: string): string {
  if (text.length <= MAX_SUMMARY_LENGTH) return text;
  const cut = text.slice(0, MAX_SUMMARY_LENGTH);
  const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return sentence > MAX_SUMMARY_LENGTH / 2 ? cut.slice(0, sentence + 1) : `${cut.trimEnd()}...`;
}

/**
 * Some Turkish feeds label local time as GMT, which puts fresh items three
 * hours into the future. Those are shifted back to Turkish time.
 */
export function parseDate(value: string | undefined, now: number): string | null {
  const time = value ? Date.parse(value) : NaN;
  if (Number.isNaN(time)) return null;
  const shifted = time > now + 5 * 60_000 ? time - 3 * 3_600_000 : time;
  return new Date(Math.min(shifted, now)).toISOString();
}

const parser = new Parser<unknown, { summary?: string }>();

export async function parseFeed(xml: string, source: string, now: number): Promise<NewsItem[]> {
  const feed = await parser.parseString(xml);
  return feed.items.flatMap((item) => {
    const title = cleanText(item.title ?? "");
    if (!title) return [];
    const summary = cleanText(item.summary || item.content || "");
    return [
      {
        title,
        summary: shorten(summary || title),
        source,
        publishedAt: parseDate(item.isoDate ?? item.pubDate, now),
      },
    ];
  });
}

async function fetchFeed(feed: Feed): Promise<NewsItem[]> {
  const response = await fetch(feed.url, {
    headers: { "User-Agent": "TelegunRSS/1.0", Accept: "application/rss+xml, application/xml" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return parseFeed(await response.text(), feed.source, Date.now());
}

export function mergeNews(items: NewsItem[], limit = MAX_ITEMS): NewsItem[] {
  const unique = new Map<string, NewsItem>();
  for (const item of items) {
    const key = item.title.toLocaleLowerCase("tr");
    if (!unique.has(key)) unique.set(key, item);
  }
  return [...unique.values()]
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
    .slice(0, limit);
}

/** Latest headlines of a category; empty when no feed can be reached. */
export async function getNews(category: NewsCategory): Promise<NewsItem[]> {
  const feeds: Feed[] = FEEDS[category];
  const results = await Promise.allSettled(feeds.map(fetchFeed));
  return mergeNews(
    results.flatMap((result, index) => {
      if (result.status === "fulfilled") return result.value;
      console.error(`RSS ${feeds[index].url}:`, result.reason);
      return [];
    }),
  );
}
