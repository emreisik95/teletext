import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getPage } from "@/lib/pages";
import { isOnAir, neighbourPage, NEWS_SECTIONS, ON_AIR, parsePageNumber } from "@/lib/pages/directory";
import type { TeletextPage } from "@/types/teletext";
import { gridErrors } from "./gridErrors";

const LONG_TEXT =
  "Çekoslovakyalılaştıramadıklarımızdanmışsınızcasına uzun bir sözcük; ardından “tırnaklar”, 25 €, %40 ve … gibi işaretler. ";

function feed(): string {
  const items = Array.from(
    { length: 12 },
    (_, index) => `
      <item>
        <title><![CDATA[${index + 1}. haber: ${index % 2 ? "kısa" : LONG_TEXT}]]></title>
        <description><![CDATA[<p>${LONG_TEXT.repeat(index)}</p>]]></description>
        <pubDate>${new Date(Date.now() - index * 60_000).toUTCString()}</pubDate>
      </item>`,
  );
  return `<?xml version="1.0"?><rss version="2.0"><channel>${items.join("")}</channel></rss>`;
}

const offline = () => Promise.reject(new Error("offline"));
const onlyNews = (url: string | URL | Request) =>
  /espn|open-meteo/.test(String(url)) ? offline() : Promise.resolve(new Response(feed()));

function textOf(page: TeletextPage | null): string {
  return (page?.subpages ?? [])
    .flatMap((subpage) => subpage.rows.flatMap((row) => row.spans.map((span) => span.text)))
    .join(" ");
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("pages", () => {
  it.each([
    ["without any data source", offline],
    ["with long headlines", onlyNews],
  ])("all fit a teletext screen %s", async (_, source) => {
    vi.stubGlobal("fetch", vi.fn(source));
    const pages = await Promise.all(ON_AIR.map(getPage));
    expect(pages.map((page) => page?.number)).toEqual([...ON_AIR]);
    expect(pages.flatMap((page) => (page ? gridErrors(page) : []))).toEqual([]);
  });

  it("says so when the news cannot be reached, instead of making it up", async () => {
    vi.stubGlobal("fetch", vi.fn(offline));
    for (const number of [101, 131, 405, 410]) {
      expect(textOf(await getPage(number))).not.toContain("Kaynak");
    }
  });

  it("splits a long article over subpages", async () => {
    vi.stubGlobal("fetch", vi.fn(onlyNews));
    const long = await getPage(139);
    expect(long?.subpages.length).toBeGreaterThan(1);
    expect(textOf(long)).toContain(`1/${long?.subpages.length}`);
  });

  it("returns null for a page that is not on air", async () => {
    vi.stubGlobal("fetch", vi.fn(offline));
    expect(await getPage(250)).toBeNull();
    expect(await getPage(799)).toBeNull();
  });
});

describe("page directory", () => {
  it("lists every page once", () => {
    expect(new Set(ON_AIR).size).toBe(ON_AIR.length);
    for (const section of NEWS_SECTIONS) expect(isOnAir(section.firstArticle)).toBe(true);
  });

  it("stays clear of /404, which Next.js answers itself", () => {
    expect(isOnAir(404)).toBe(false);
  });

  it("accepts three digits in magazines 1 to 8", () => {
    expect(parsePageNumber("/101")).toBe(101);
    expect(parsePageNumber("899")).toBe(899);
    for (const wrong of ["/", "/99", "/900", "/1000", "/abc", "/101/x"]) {
      expect(parsePageNumber(wrong)).toBeNull();
    }
  });

  it("steps through the pages and wraps around", () => {
    expect(neighbourPage(100, 1)).toBe(101);
    expect(neighbourPage(250, 1)).toBe(300);
    expect(neighbourPage(899, 1)).toBe(100);
    expect(neighbourPage(100, -1)).toBe(899);
  });
});
