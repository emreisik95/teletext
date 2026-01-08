import { TeletextPage } from "@/types/teletext";
import { createEmptyGrid, setRow, centerText, wrapText } from "@/lib/teletext/renderer";
import { BLOCK } from "@/lib/teletext/graphics";
import { getTeletextNews, type TeletextNewsItem } from "@/lib/rss";

// Graduation cap icon - cleaner teletext style
const GRADUATION_CAP = [
  "      ▄▄▄▄▄▄▄▄      ",
  "    ▄█████████▄    ",
  "  ▄██████████████▄  ",
  "  ▀▀▀▀▀▀██▀▀▀▀▀▀▀  ",
  "        ██         ",
  "        ██         ",
  "       ████        ",
];

// Open book icon
const OPEN_BOOK = [
  "   ▄▄▄▄▄▄▄▄▄▄▄    ",
  "  █▀▀▀▀▀█▀▀▀▀▀█   ",
  "  █ ═══ █ ═══ █   ",
  "  █ ═══ █ ═══ █   ",
  "  █ ═══ █ ═══ █   ",
  "  ▀▀▀▀▀▀▀▀▀▀▀▀▀   ",
];

// Helper to get education news with fallback
async function getEducationNews(): Promise<TeletextNewsItem[]> {
  try {
    const news = await getTeletextNews('egitim');
    if (news && news.length > 0) {
      return news;
    }
  } catch (error) {
    console.error('Error fetching education news:', error);
  }

  // Return fallback if no news
  return [
    { title: "YKS başvuru tarihleri açıklandı", description: "2026 YKS başvuruları Şubat ayında başlayacak. Adaylar ÖSYM sitesinden başvuru yapabilecek.", source: "Sistem" },
    { title: "KPSS sonuçları bekleniyor", description: "Kamu Personel Seçme Sınavı sonuçları önümüzdeki hafta açıklanacak.", source: "Sistem" },
    { title: "Yeni müfredat değişiklikleri", description: "MEB yeni eğitim müfredatı hakkında açıklama yaptı.", source: "Sistem" },
    { title: "Öğretmen atama takvimi", description: "2026 yılı öğretmen atama takvimi belirlendi.", source: "Sistem" },
    { title: "Üniversite kontenjanları", description: "Yeni dönem üniversite kontenjanları genişletildi.", source: "Sistem" },
  ];
}

export async function generateEducationPage(pageNum: number): Promise<TeletextPage> {
  const grid = createEmptyGrid();

  if (pageNum === 400) {
    // Education Index with pixel art
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "cyan", "black");
    setRow(grid, 4, centerText("EĞİTİM"), "cyan", "black");

    setRow(grid, 6, "  401  Üniversite Sınavları", "white", "black");
    setRow(grid, 7, "  402  Yabancı Dil Kursları", "white", "black");
    setRow(grid, 8, "  403  Online Eğitim", "white", "black");
    setRow(grid, 9, "  404  Burslar & Destekler", "white", "black");
    setRow(grid, 10, "  405  Eğitim Haberleri", "yellow", "black");

    for (let col = 2; col < 5; col++) {
      grid[6][col].link = 401;
      grid[7][col].link = 402;
      grid[8][col].link = 403;
      grid[9][col].link = 404;
      grid[10][col].link = 405;
    }

    setRow(grid, 12, BLOCK.HORIZONTAL.repeat(40), "cyan", "black");

    // Add pixel art on the right side
    let artRow = 6;
    for (const line of GRADUATION_CAP) {
      setRow(grid, artRow, line, "cyan", "black", 22);
      artRow++;
    }

    setRow(grid, 16, "  Yaklaşan Sınavlar:", "yellow", "black");
    setRow(grid, 18, "  ▪ YKS 2026 - Haziran", "green", "black");
    setRow(grid, 19, "  ▪ KPSS 2026 - Eylül", "green", "black");
    setRow(grid, 20, "  ▪ ALES 2026 - Mayıs", "green", "black");

    return {
      number: 400,
      title: "EĞİTİM",
      rows: grid,
      fastText: { red: 100, green: 405, yellow: 300, cyan: 800 },
    };
  }

  if (pageNum === 401) {
    // University Exams
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "yellow", "black");
    setRow(grid, 4, centerText("ÜNİVERSİTE SINAVLARI"), "yellow", "black");

    setRow(grid, 6, " YKS 2026 Takvimi:", "cyan", "black");
    setRow(grid, 8, " ▪ Başvuru: Şubat 2026", "white", "black");
    setRow(grid, 9, " ▪ TYT: Haziran 2026", "white", "black");
    setRow(grid, 10, " ▪ AYT: Haziran 2026", "white", "black");
    setRow(grid, 11, " ▪ YDT: Haziran 2026", "white", "black");

    setRow(grid, 13, " Tercih Dönemi:", "yellow", "black");
    setRow(grid, 14, " ▪ Temmuz 2026", "white", "black");

    setRow(grid, 16, " Bilgi: osym.gov.tr", "green", "black");

    return {
      number: 401,
      title: "ÜNİVERSİTE SINAVLARI",
      rows: grid,
      fastText: { red: 400, green: 402, yellow: 300, cyan: 100 },
    };
  }

  if (pageNum === 402) {
    // Language Courses
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "green", "black");
    setRow(grid, 4, centerText("YABANCI DİL KURSLARI"), "green", "black");

    setRow(grid, 6, " Popüler Dil Sınavları:", "yellow", "black");
    setRow(grid, 8, " ▪ TOEFL - İngilizce", "white", "black");
    setRow(grid, 9, " ▪ IELTS - İngilizce", "white", "black");
    setRow(grid, 10, " ▪ YDS - Devlet Sınavı", "white", "black");
    setRow(grid, 11, " ▪ Goethe - Almanca", "white", "black");

    setRow(grid, 13, " Ücretsiz Kaynaklar:", "cyan", "black");
    setRow(grid, 15, " ▪ Duolingo", "white", "black");
    setRow(grid, 16, " ▪ BBC Learning English", "white", "black");
    setRow(grid, 17, " ▪ Deutsche Welle", "white", "black");

    return {
      number: 402,
      title: "YABANCI DİL",
      rows: grid,
      fastText: { red: 400, green: 403, yellow: 401, cyan: 100 },
    };
  }

  if (pageNum === 403) {
    // Online Education
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "magenta", "black");
    setRow(grid, 4, centerText("ONLINE EĞİTİM"), "magenta", "black");

    setRow(grid, 6, " Popüler Platformlar:", "yellow", "black");
    setRow(grid, 8, " ▪ Coursera - Üniversite dersleri", "white", "black");
    setRow(grid, 9, " ▪ Udemy - Teknik kurslar", "white", "black");
    setRow(grid, 10, " ▪ Khan Academy - Ücretsiz", "white", "black");
    setRow(grid, 11, " ▪ edX - MIT/Harvard dersleri", "white", "black");

    setRow(grid, 13, " Türkçe Platformlar:", "cyan", "black");
    setRow(grid, 15, " ▪ BTK Akademi - Ücretsiz", "white", "black");
    setRow(grid, 16, " ▪ Turkcell Akademi", "white", "black");
    setRow(grid, 17, " ▪ Açık Ders - Üniversiteler", "white", "black");

    return {
      number: 403,
      title: "ONLINE EĞİTİM",
      rows: grid,
      fastText: { red: 400, green: 404, yellow: 402, cyan: 100 },
    };
  }

  if (pageNum === 404) {
    // Scholarships
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "yellow", "black");
    setRow(grid, 4, centerText("BURSLAR & DESTEKLER"), "yellow", "black");

    setRow(grid, 6, " Devlet Bursları:", "cyan", "black");
    setRow(grid, 8, " ▪ KYK Burs ve Kredi", "white", "black");
    setRow(grid, 9, " ▪ TÜBİTAK Bursları", "white", "black");
    setRow(grid, 10, " ▪ MEB Yurt Dışı Bursları", "white", "black");

    setRow(grid, 12, " Özel Burslar:", "green", "black");
    setRow(grid, 14, " ▪ TEV Bursları", "white", "black");
    setRow(grid, 15, " ▪ Koç Vakfı Bursları", "white", "black");
    setRow(grid, 16, " ▪ Sabancı Vakfı", "white", "black");

    setRow(grid, 19, " Başvurular: turkiyeburslari.gov.tr", "magenta", "black");

    return {
      number: 404,
      title: "BURSLAR",
      rows: grid,
      fastText: { red: 400, green: 405, yellow: 403, cyan: 100 },
    };
  }

  if (pageNum === 405) {
    // Education News Index - Shows list of news with links to sub-pages
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "red", "black");
    setRow(grid, 4, centerText("EĞİTİM HABERLERİ"), "red", "black");

    const newsItems = await getEducationNews();

    // Add news icon pixel art
    let iconRow = 5;
    for (const line of OPEN_BOOK) {
      setRow(grid, iconRow, line, "red", "black", 28);
      iconRow++;
    }

    setRow(grid, 6, " Son Haberler:", "yellow", "black");

    let currentRow = 8;
    const maxNews = Math.min(newsItems.length, 5); // Show up to 5 news items

    for (let i = 0; i < maxNews && currentRow < 20; i++) {
      const news = newsItems[i];
      const pageLink = 410 + i; // Links to pages 410, 411, 412, etc.

      // Show news number and truncated title
      const prefix = `${pageLink}`;
      const title = news.title.slice(0, 32);
      setRow(grid, currentRow, ` ${prefix}  ${title}`, "white", "black");

      // Make the page number clickable
      for (let col = 1; col < 4; col++) {
        grid[currentRow][col].link = pageLink;
        grid[currentRow][col].fg = "cyan";
      }

      currentRow += 2;
    }

    setRow(grid, 21, " Detay için sayfa numarasını girin", "green", "black");
    setRow(grid, 22, " Kaynak: NTV Eğitim", "cyan", "black");

    return {
      number: 405,
      title: "EĞİTİM HABERLERİ",
      rows: grid,
      fastText: { red: 400, green: 410, yellow: 404, cyan: 100 },
    };
  }

  // Dynamic sub-pages for individual news articles (410-419)
  if (pageNum >= 410 && pageNum <= 419) {
    const newsIndex = pageNum - 410;
    const newsItems = await getEducationNews();

    if (newsIndex >= newsItems.length) {
      // No news at this index
      setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "red", "black");
      setRow(grid, 4, centerText("HABER BULUNAMADI"), "red", "black");
      setRow(grid, 10, centerText("Bu sayfa için haber yok"), "yellow", "black");
      setRow(grid, 12, centerText("Ana sayfa için 405 tuşlayın"), "cyan", "black");

      return {
        number: pageNum,
        title: "HABER YOK",
        rows: grid,
        fastText: { red: 405, green: pageNum < 419 ? pageNum + 1 : 410, yellow: pageNum > 410 ? pageNum - 1 : 419, cyan: 400 },
      };
    }

    const news = newsItems[newsIndex];

    // Article detail page with pixel art decoration
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "yellow", "black");

    // Title (wrap to multiple lines if needed)
    const titleLines = wrapText(news.title, 38);
    let row = 4;
    for (const line of titleLines.slice(0, 2)) {
      setRow(grid, row, ` ${line}`, "yellow", "black");
      row++;
    }

    setRow(grid, row, BLOCK.HORIZONTAL.repeat(40), "cyan", "black");
    row += 2;

    // News icon on top right
    let artRow = 4;
    for (const line of OPEN_BOOK.slice(0, 3)) {
      setRow(grid, artRow, line, "cyan", "black", 28);
      artRow++;
    }

    // Description (wrap to multiple lines)
    const descLines = wrapText(news.description, 38);
    for (const line of descLines) {
      if (row >= 18) break;
      setRow(grid, row, ` ${line}`, "white", "black");
      row++;
    }

    // Source and navigation
    setRow(grid, 20, ` Kaynak: ${news.source}`, "cyan", "black");
    setRow(grid, 21, BLOCK.HORIZONTAL.repeat(40), "green", "black");

    // Navigation hint
    const prevPage = newsIndex > 0 ? 410 + newsIndex - 1 : 419;
    const nextPage = newsIndex < Math.min(newsItems.length - 1, 9) ? 410 + newsIndex + 1 : 410;
    setRow(grid, 22, ` ◄ ${prevPage}  Liste: 405  ${nextPage} ►`, "green", "black");

    return {
      number: pageNum,
      title: news.title.slice(0, 20),
      rows: grid,
      fastText: {
        red: 405,
        green: nextPage,
        yellow: prevPage,
        cyan: 400
      },
    };
  }

  // Default - redirect to index
  return generateEducationPage(400);
}
