import { TeletextPage } from "@/types/teletext";
import { createEmptyGrid, setRow, wrapText, centerText } from "@/lib/teletext/renderer";
import { BLOCK } from "@/lib/teletext/graphics";

interface NewsItem {
  title: string;
  description: string;
  source: string;
}

// Simulated news data
const NEWS_DATA: Record<number, { title: string; items: NewsItem[] }> = {
  101: {
    title: "GUNCEL HABERLER",
    items: [
      {
        title: "Teknoloji devleri yapay zeka yatirimlarini artiriyor",
        description: "Dunya genelinde yapay zeka alaninda yatirimlar hiz kesmeden devam ediyor.",
        source: "BBC"
      },
      {
        title: "Ekonomide buyume rakamlari aciklandi",
        description: "Merkez Bankasi yeni ekonomik gostergeleri paylasti.",
        source: "Reuters"
      },
      {
        title: "Iklim degisikligi zirvesi basliyor",
        description: "Dunya liderleri cevre konularini gorusmek uzere bir araya geliyor.",
        source: "BBC"
      }
    ]
  },
  102: {
    title: "TURKIYE HABERLERI",
    items: [
      {
        title: "Meclis'te yeni donem basladi",
        description: "Yeni yasama yilinin ilk oturumu gerceklestirildi.",
        source: "AA"
      },
      {
        title: "Ihracat rakamlari aciklandi",
        description: "Dis ticaret dengesi olumlu seyrediyor.",
        source: "Reuters"
      }
    ]
  },
  110: {
    title: "DUNYA HABERLERI",
    items: [
      {
        title: "ABD secimlerinde son durum",
        description: "Amerika'da secim hazirliklari tum hiziyla devam ediyor.",
        source: "BBC"
      },
      {
        title: "Avrupa Birligi yeni kararlar aldi",
        description: "AB zirvesinde onemli ekonomik ve politik kararlar alindi.",
        source: "Reuters"
      },
      {
        title: "Asya'da deprem meydana geldi",
        description: "Pasifik bolgesinde siddetli deprem yasandi.",
        source: "BBC"
      }
    ]
  },
  120: {
    title: "EKONOMI",
    items: [
      {
        title: "Borsa rekor kirdi",
        description: "Hisse senetleri tarihi zirveye ulasti.",
        source: "Reuters"
      },
      {
        title: "Dolar ve Euro'da son durum",
        description: "Doviz piyasalarinda hareketlilik suruyor.",
        source: "BBC"
      },
      {
        title: "Altin fiyatlari yukseliste",
        description: "Degerli metallerde yukari yonlu hareket goruluyor.",
        source: "Reuters"
      }
    ]
  }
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

  const newsData = NEWS_DATA[pageNum] || NEWS_DATA[101];

  setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "cyan", "black");

  let currentRow = 5;

  for (let i = 0; i < newsData.items.length && currentRow < 22; i++) {
    const item = newsData.items[i];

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
    title: newsData.title,
    rows: grid,
    fastText: {
      red: 100,
      green: pageNum < 199 ? pageNum + 1 : 101,
      yellow: pageNum > 101 ? pageNum - 1 : 199,
      cyan: 300,
    },
  };
}
