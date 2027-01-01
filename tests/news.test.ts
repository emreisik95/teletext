import { describe, expect, it } from "vitest";
import { cleanText, mergeNews, parseDate, parseFeed } from "@/lib/data/news";

const NOW = Date.parse("2027-01-01T12:00:00Z");

describe("cleanText", () => {
  it("removes markup and decodes entities", () => {
    expect(cleanText("<p>T&uuml;rkiye&#39;de <b>k&#305;&#351;</b></p>\n &amp; kar")).toBe(
      "Türkiye'de kış & kar",
    );
  });

  it("drops scripts and the read-more line", () => {
    expect(cleanText("<script>alert(1)</script>Haber. Devamı için tıklayınız")).toBe("Haber.");
  });
});

describe("parseDate", () => {
  it("keeps correct dates", () => {
    expect(parseDate("Fri, 01 Jan 2027 11:00:00 GMT", NOW)).toBe("2027-01-01T11:00:00.000Z");
  });

  it("moves Turkish time that is labelled GMT back by three hours", () => {
    expect(parseDate("Fri, 01 Jan 2027 14:50:00 GMT", NOW)).toBe("2027-01-01T11:50:00.000Z");
  });

  it("returns null without a usable date", () => {
    expect(parseDate(undefined, NOW)).toBeNull();
    expect(parseDate("dün", NOW)).toBeNull();
  });
});

describe("parseFeed", () => {
  it("reads items and uses the title when there is no summary", async () => {
    const xml = `<?xml version="1.0"?><rss version="2.0"><channel>
      <item><title>Birinci</title><description>Özet</description></item>
      <item><title>İkinci</title></item>
      <item><description>Başlıksız</description></item>
    </channel></rss>`;
    expect(await parseFeed(xml, "NTV", NOW)).toEqual([
      { title: "Birinci", summary: "Özet", source: "NTV", publishedAt: null },
      { title: "İkinci", summary: "İkinci", source: "NTV", publishedAt: null },
    ]);
  });
});

describe("mergeNews", () => {
  const item = (title: string, publishedAt: string | null) => ({
    title,
    summary: title,
    source: "NTV",
    publishedAt,
  });

  it("puts the newest first and removes repeated headlines", () => {
    const merged = mergeNews([
      item("Eski", "2027-01-01T08:00:00.000Z"),
      item("Tarihsiz", null),
      item("YENİ", "2027-01-01T11:00:00.000Z"),
      item("yeni", "2027-01-01T11:30:00.000Z"),
    ]);
    expect(merged.map(({ title }) => title)).toEqual(["YENİ", "Eski", "Tarihsiz"]);
  });

  it("limits the list", () => {
    const many = Array.from({ length: 20 }, (_, index) => item(`Haber ${index}`, null));
    expect(mergeNews(many, 9)).toHaveLength(9);
  });
});
