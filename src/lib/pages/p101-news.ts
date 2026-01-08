import { TeletextPage } from "@/types/teletext";
import { createEmptyGrid, setRow, wrapText, centerText } from "@/lib/teletext/renderer";
import { BLOCK } from "@/lib/teletext/graphics";
import { getTeletextNews, type TeletextNewsItem } from "@/lib/rss";

// Fallback mock data when RSS feeds are unavailable
const FALLBACK_NEWS: Record<number, { title: string; items: TeletextNewsItem[] }> = {
  101: {
    title: "GUNCEL HABERLER",
    items: [
      { title: "Haberler yükleniyor...", description: "RSS beslemeleri alınıyor.", source: "Sistem" }
    ]
  },
  102: {
    title: "TURKIYE HABERLERI",
    items: [
      { title: "Haberler yükleniyor...", description: "RSS beslemeleri alınıyor.", source: "Sistem" }
    ]
  },
  110: {
    title: "DUNYA HABERLERI",
    items: [
      { title: "Haberler yükleniyor...", description: "RSS beslemeleri alınıyor.", source: "Sistem" }
    ]
  },
  120: {
    title: "EKONOMI",
    items: [
      { title: "Haberler yükleniyor...", description: "RSS beslemeleri alınıyor.", source: "Sistem" }
    ]
  }
};

// Page to category mapping
const PAGE_CATEGORIES: Record<number, string> = {
  101: 'guncel',
  102: 'turkiye',
  110: 'dunya',
  120: 'ekonomi',
};

// Page titles
const PAGE_TITLES: Record<number, string> = {
  101: 'GÜNCEL HABERLER',
  102: 'TÜRKİYE HABERLERİ',
  110: 'DÜNYA HABERLERİ',
  120: 'EKONOMİ',
};

// Weather data for page 180
const WEATHER_DATA = {
  title: "HAVA DURUMU",
  cities: [
    { name: "Istanbul", temp: 12, condition: "Parcali Bulutlu" },
    { name: "Ankara", temp: 8, condition: "Gunesli" },
    { name: "Izmir", temp: 15, condition: "Acik" },
    { name: "Antalya", temp: 18, condition: "Gunesli" },
    { name: "Bursa", temp: 10, condition: "Bulutlu" },
    { name: "Adana", temp: 16, condition: "Parcali Bulutlu" },
    { name: "Trabzon", temp: 9, condition: "Yagmurlu" },
    { name: "Konya", temp: 7, condition: "Acik" },
  ]
};

export async function generateNewsPage(pageNum: number): Promise<TeletextPage> {
  const grid = createEmptyGrid();

  // Weather page
  if (pageNum === 180) {
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "cyan", "black");
    setRow(grid, 4, centerText("HAVA DURUMU"), "cyan", "black");

    setRow(grid, 6, " SEHIR          SICAKLIK  DURUM", "yellow", "black");
    setRow(grid, 7, BLOCK.HORIZONTAL.repeat(40), "yellow", "black");

    let row = 8;
    for (const city of WEATHER_DATA.cities) {
      const tempStr = `${city.temp}C`.padStart(4);
      const line = ` ${city.name.padEnd(14)} ${tempStr}      ${city.condition}`;
      setRow(grid, row, line, "white", "black");
      row++;
    }

    setRow(grid, 18, BLOCK.HORIZONTAL.repeat(40), "cyan", "black");
    setRow(grid, 20, " 5 Gunluk Tahmin: 181", "green", "black");
    setRow(grid, 21, " Dunya Hava Durumu: 182", "green", "black");

    return {
      number: 180,
      title: "HAVA DURUMU",
      rows: grid,
      fastText: { red: 100, green: 101, yellow: 300, cyan: 800 },
    };
  }

  // Fetch news from RSS feeds
  const category = PAGE_CATEGORIES[pageNum] || 'guncel';
  let newsItems: TeletextNewsItem[];

  try {
    newsItems = await getTeletextNews(category as 'guncel' | 'turkiye' | 'dunya' | 'ekonomi' | 'spor' | 'egitim' | 'teknoloji' | 'yasam');

    // Use fallback if no items returned
    if (!newsItems || newsItems.length === 0) {
      const fallback = FALLBACK_NEWS[pageNum] || FALLBACK_NEWS[101];
      newsItems = fallback.items;
    }
  } catch (error) {
    console.error('Error fetching news:', error);
    const fallback = FALLBACK_NEWS[pageNum] || FALLBACK_NEWS[101];
    newsItems = fallback.items;
  }

  const title = PAGE_TITLES[pageNum] || 'GÜNCEL HABERLER';

  setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "cyan", "black");

  let currentRow = 5;

  for (let i = 0; i < newsItems.length && currentRow < 22; i++) {
    const item = newsItems[i];

    // News title
    setRow(grid, currentRow, `${BLOCK.FULL} ${item.title.slice(0, 37)}`, "yellow", "black");
    currentRow++;

    // Description (wrap if needed)
    const descLines = wrapText(item.description, 38);
    for (const line of descLines) {
      if (currentRow >= 22) break;
      setRow(grid, currentRow, `  ${line}`, "white", "black");
      currentRow++;
    }

    // Source
    if (currentRow < 22) {
      setRow(grid, currentRow, `  Kaynak: ${item.source}`, "cyan", "black");
      currentRow += 2;
    }
  }

  // Navigation hint
  setRow(grid, 23, "  Haberler: 101-199", "green", "black");

  return {
    number: pageNum,
    title: title,
    rows: grid,
    fastText: {
      red: 100,
      green: pageNum < 199 ? pageNum + 1 : 101,
      yellow: pageNum > 101 ? pageNum - 1 : 199,
      cyan: 300,
    },
  };
}
