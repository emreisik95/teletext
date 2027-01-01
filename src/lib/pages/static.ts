import type { NewsItem } from "@/lib/data/news";
import { definePage, fitText, SubpageBuilder, wrapText } from "@/lib/teletext/builder";
import { dotsToMosaic, MOSAIC_BASE, SEPARATED_MOSAIC_BASE } from "@/lib/teletext/font";
import type { FastTextLink, TeletextColor, TeletextPage } from "@/types/teletext";

/** Two entries side by side, as on a classic index page. */
function pair(
  page: SubpageBuilder,
  row: number,
  left: [number, string] | null,
  right: [number, string] | null,
): void {
  const sides = [left, right];
  page.line(
    row,
    sides.flatMap((side, index) =>
      side
        ? [
            { text: String(side[0]), fg: "yellow" as const, col: 1 + index * 20 },
            { text: side[1], col: 6 + index * 20 },
          ]
        : [],
    ),
  );
  sides.forEach((side, index) => {
    if (side) page.link(row, 1 + index * 20, 5 + side[1].length, side[0], `${side[0]} ${side[1]}`);
  });
}

function headings(page: SubpageBuilder, row: number, left: string, right: string): void {
  page.line(row, [
    { text: left, fg: "cyan", col: 1 },
    { text: right, fg: "cyan", col: 21 },
  ]);
}

export function homePage(topStory: NewsItem | undefined): TeletextPage {
  const page = new SubpageBuilder().banner(1, "TELEGÜN", "yellow", "red");

  headings(page, 5, "HABERLER", "SPOR");
  pair(page, 6, [101, "Gündem"], [301, "Haberler"]);
  pair(page, 7, [102, "Türkiye"], [310, "Süper Lig"]);
  pair(page, 8, [110, "Dünya"], [311, "Fikstür"]);
  pair(page, 9, [120, "Ekonomi"], [312, "Canlı skor"]);
  pair(page, 10, [150, "Teknoloji"], [330, "Basketbol"]);
  pair(page, 11, [160, "Yaşam"], [350, "Formula 1"]);

  headings(page, 13, "HAVA DURUMU", "KÜLTÜR-EĞİTİM");
  pair(page, 14, [180, "Türkiye"], [360, "Kültür"]);
  pair(page, 15, [181, "5 günlük"], [400, "Eğitim"]);
  pair(page, 16, [182, "Dünya"], [405, "Eğitim haber"]);

  headings(page, 18, "EĞLENCE", "YARDIM");
  pair(page, 19, [700, "Zil sesleri"], [899, "Kullanım"]);
  pair(page, 20, [800, "Nostalji"], null);

  if (topStory) {
    page.rule(21, "blue");
    page.line(22, [
      { text: "131", fg: "yellow", col: 1 },
      { text: fitText(topStory.title, 33), fg: "green", col: 6 },
    ]);
    page.link(22, 1, 38, 131, topStory.title);
  }
  page.text(23, "Sayfa numarasını tuşlayın", "cyan", 7);

  return definePage(100, "ANA SAYFA", page, [
    { label: "Haberler", page: 101 },
    { label: "Spor", page: 300 },
    { label: "Hava", page: 180 },
    { label: "Melodiler", page: 700 },
  ]);
}

export function helpPage(): TeletextPage {
  const page = new SubpageBuilder().banner(1, "YARDIM", "yellow", "blue");
  const keys: [string, string][] = [
    ["0-9", "Üç haneli sayfa numarası"],
    ["← →", "Alt sayfa (1/3, 2/3...)"],
    ["↑ ↓", "Sonraki / önceki sayfa"],
    ["K Y S M", "Kırmızı, yeşil, sarı, mavi tuş"],
    ["BOŞLUK", "Alt sayfayı beklet / devam et"],
    ["ESC", "Aramadan vazgeç"],
    ["C", "CRT efekti: tam, çizgi, kapalı"],
  ];
  page.text(5, "KLAVYE", "cyan");
  keys.forEach(([key, action], index) =>
    page.line(7 + index, [
      { text: key, fg: "yellow", col: 1 },
      { text: action, col: 9 },
    ]),
  );
  wrapText(
    "Telefonda kumanda ekranın altındadır, bilgisayarda KUMANDA düğmesiyle açılır. Sayfadaki numaralara ve alttaki renkli yazılara da basabilirsiniz.",
    38,
  ).forEach((line, index) => page.text(15 + index, line));
  page.text(21, "Haberler beş dakikada bir yenilenir.", "green");
  return definePage(899, "NASIL KULLANILIR", page, [
    { label: "Ana sayfa", page: 100 },
    { label: "Haberler", page: 101 },
    { label: "Spor", page: 300 },
    { label: "Nostalji", page: 800 },
  ]);
}

interface ListPage {
  title: string;
  groups: { heading: string; items: string[] }[];
  footer?: string;
}

const EDUCATION_PAGES: Record<number, ListPage> = {
  401: {
    title: "SINAVLAR",
    groups: [
      {
        heading: "ÜNİVERSİTEYE GİRİŞ (YKS)",
        items: ["TYT - Temel Yeterlilik Testi", "AYT - Alan Yeterlilik Testi", "YDT - Yabancı Dil Testi"],
      },
      {
        heading: "DİĞER SINAVLAR",
        items: ["KPSS - Kamu personeli", "ALES - Lisansüstü eğitim", "YDS - Yabancı dil", "DGS - Dikey geçiş"],
      },
    ],
    footer: "Güncel tarihler: osym.gov.tr",
  },
  402: {
    title: "YABANCI DİL",
    groups: [
      {
        heading: "DİL SINAVLARI",
        items: ["TOEFL - İngilizce", "IELTS - İngilizce", "YDS - Devlet sınavı", "Goethe - Almanca"],
      },
      { heading: "ÜCRETSİZ KAYNAKLAR", items: ["Duolingo", "BBC Learning English", "Deutsche Welle"] },
    ],
  },
  403: {
    title: "ONLINE EĞİTİM",
    groups: [
      {
        heading: "PLATFORMLAR",
        items: ["Coursera - Üniversite dersleri", "Udemy - Teknik kurslar", "Khan Academy - Ücretsiz", "edX - MIT ve Harvard dersleri"],
      },
      { heading: "TÜRKÇE", items: ["BTK Akademi - Ücretsiz", "Turkcell Akademi", "Açık Ders - Üniversiteler"] },
    ],
  },
  406: {
    title: "BURSLAR",
    groups: [
      { heading: "DEVLET BURSLARI", items: ["KYK burs ve kredi", "TÜBİTAK bursları", "MEB yurt dışı bursları"] },
      { heading: "VAKIF BURSLARI", items: ["Türk Eğitim Vakfı (TEV)", "Vehbi Koç Vakfı", "Sabancı Vakfı"] },
    ],
    footer: "Başvurular: kurumların kendi siteleri",
  },
};

const NOSTALGIA_PAGES: Record<number, ListPage> = {
  803: {
    title: "90'LAR",
    groups: [
      {
        heading: "HATIRLAR MISINIZ?",
        items: [
          "Walkman ve kasetçalarlar",
          "VHS kaset kiralamak",
          "Atari ve Nintendo oyunları",
          "Çevirmeli internetin sesi",
          "Tamagotchi beslemek",
          "Taso ve sporcu kartları",
        ],
      },
      {
        heading: "TELEVİZYON KARŞISINDA",
        items: ["Sabah 7'de çizgi filmler", "Yayın akışına teletextten bakmak", "Maç skorunu 1/3'te beklemek"],
      },
    ],
  },
  804: {
    title: "ESKİ TV",
    groups: [
      {
        heading: "UNUTULMAZ DİZİLER",
        items: ["Bizimkiler", "Süper Baba", "İkinci Bahar", "Çocuklar Duymasın", "Dadı"],
      },
      { heading: "ÇİZGİ FİLMLER", items: ["Ninja Kaplumbağalar", "Tom ve Jerry", "Transformers", "Voltron"] },
    ],
  },
};

function listPage(
  number: number,
  content: ListPage,
  banner: [string, TeletextColor, TeletextColor],
  fastText: FastTextLink[],
): TeletextPage {
  const page = new SubpageBuilder().banner(1, ...banner);
  page.text(5, content.title, "yellow");
  let row = 7;
  for (const group of content.groups) {
    page.text(row++, group.heading, "cyan");
    for (const item of group.items) page.text(row++, item, "white", 3);
    row += 1;
  }
  if (content.footer) page.text(23, content.footer, "green");
  return definePage(number, content.title, page, fastText);
}

function educationPage(number: number): TeletextPage | null {
  const fastText: FastTextLink[] = [
    { label: "Eğitim", page: 400 },
    { label: "Sonraki", page: number < 403 ? number + 1 : number === 403 ? 406 : 405 },
    { label: "Haberler", page: 405 },
    { label: "Ana sayfa", page: 100 },
  ];
  if (number === 400) {
    const page = new SubpageBuilder()
      .banner(1, "EĞİTİM", "blue", "cyan")
      .entry(6, 401, "Sınavlar")
      .entry(8, 402, "Yabancı dil")
      .entry(10, 403, "Online eğitim")
      .entry(12, 405, "Eğitim haberleri")
      .entry(14, 406, "Burslar")
      .text(23, "Sayfa numarasını tuşlayın", "green");
    return definePage(400, "EĞİTİM", page, [
      { label: "Ana sayfa", page: 100 },
      { label: "Haberler", page: 405 },
      { label: "Sınavlar", page: 401 },
      { label: "Burslar", page: 406 },
    ]);
  }
  const content = EDUCATION_PAGES[number];
  return content ? listPage(number, content, ["EĞİTİM", "blue", "cyan"], fastText) : null;
}

const ABOUT_TELETEXT = [
  "Teletext, televizyon yayınının ekranda görünmeyen boş satırlarına gizlenen sayısal bilgiyle çalışır. Televizyondaki çözücü bu bilgiyi 40 sütun ve 25 satırlık sayfalara çevirir.",
  "Yayıncı bütün sayfaları sırayla ve durmadan gönderir. Numarasını tuşladığınız sayfa sıradaki turda yakalanır; başlıktaki sayacın dönmesi bundandır.",
  "Türkiye'de 1990'larda haberlere, maç sonuçlarına ve hava durumuna bakmanın en hızlı yollarından biriydi.",
];

const HISTORY: [string, string][] = [
  ["1972", "BBC, Ceefax'ı duyurdu"],
  ["1974", "Ceefax yayına başladı"],
  ["1976", "Ortak teletext standardı"],
  ["1980", "Almanya'da Videotext başladı"],
  ["1990'lar", "Türkiye'de teletext yılları"],
  ["2012", "Ceefax yayını sona erdi"],
];

const TV_ART = [
  "....#........#....",
  ".....#......#.....",
  "......#....#......",
  ".......####.......",
  ".################.",
  "##################",
  "##............#.##",
  "##............####",
  "##............#.##",
  "##............####",
  "##............####",
  "##............####",
  "##################",
  ".################.",
  "...##........##...",
];

function nostalgiaPage(number: number): TeletextPage | null {
  const fastText: FastTextLink[] = [
    { label: "Nostalji", page: 800 },
    { label: "Sonraki", page: number < 805 ? number + 1 : 801 },
    { label: "Melodiler", page: 700 },
    { label: "Ana sayfa", page: 100 },
  ];
  const base = () => new SubpageBuilder().banner(1, "NOSTALJİ", "yellow", "blue");

  if (number === 800) {
    const page = base()
      .entry(6, 801, "Teletext nedir?")
      .entry(8, 802, "Teletext tarihi")
      .entry(10, 803, "90'lar")
      .entry(12, 804, "Eski TV")
      .entry(14, 805, "Mozaik test kartı");
    dotsToMosaic(TV_ART[0].length, TV_ART.length, (x, y) => TV_ART[y]?.[x] === "#").forEach(
      (text, index) => page.line(17 + index, [{ text, fg: "cyan", col: 28, mosaic: true }]),
    );
    return definePage(800, "NOSTALJİ", page, [
      { label: "Ana sayfa", page: 100 },
      { label: "Nedir?", page: 801 },
      { label: "Tarihi", page: 802 },
      { label: "Melodiler", page: 700 },
    ]);
  }

  if (number === 801) {
    const page = base().text(5, "TELETEXT NEDİR?", "yellow");
    let row = 7;
    ABOUT_TELETEXT.forEach((paragraph, index) => {
      for (const line of wrapText(paragraph, 38)) page.text(row++, line, index % 2 ? "cyan" : "white");
      row += 1;
    });
    return definePage(801, "TELETEXT NEDİR?", page, fastText);
  }

  if (number === 802) {
    const page = base().text(5, "TELETEXT TARİHİ", "yellow");
    HISTORY.forEach(([year, event], index) =>
      page.line(8 + index * 2, [
        { text: year, fg: "cyan", col: 1 },
        { text: event, col: 11 },
      ]),
    );
    return definePage(802, "TELETEXT TARİHİ", page, fastText);
  }

  if (number === 805) {
    const page = base().text(5, "MOZAİK TEST KARTI", "yellow");
    const colors: TeletextColor[] = ["white", "yellow", "cyan", "green", "magenta", "red", "blue"];
    const solid = String.fromCharCode(MOSAIC_BASE + 63);
    for (let row = 7; row < 11; row++) {
      page.line(
        row,
        colors.map((fg, index) => ({ text: solid.repeat(4), fg, col: 2 + index * 5, mosaic: true })),
      );
    }
    [MOSAIC_BASE, SEPARATED_MOSAIC_BASE].forEach((base, block) => {
      const top = 12 + block * 4;
      page.text(top, block === 0 ? "BİTİŞİK MOZAİK" : "AYRIK MOZAİK", "cyan");
      for (let half = 0; half < 2; half++) {
        const text = Array.from({ length: 32 }, (_, i) =>
          String.fromCharCode(base + half * 32 + i),
        ).join("");
        page.line(top + 1 + half, [{ text, fg: "yellow", col: 4, mosaic: true }]);
      }
    });
    page
      .line(20, [{ text: "ÇİFT YÜKSEKLİK", fg: "green", col: 2 }], { double: true })
      .line(22, [{ text: "YANIP SÖNEN YAZI", fg: "red", col: 2, flash: true }]);
    return definePage(805, "MOZAİK TEST KARTI", page, fastText);
  }

  const content = NOSTALGIA_PAGES[number];
  return content ? listPage(number, content, ["NOSTALJİ", "yellow", "blue"], fastText) : null;
}

export function staticPage(number: number): TeletextPage | null {
  if (number === 899) return helpPage();
  if (number >= 400 && number < 500) return educationPage(number);
  if (number >= 800) return nostalgiaPage(number);
  return null;
}
