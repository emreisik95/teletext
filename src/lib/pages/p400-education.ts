import { TeletextPage } from "@/types/teletext";
import { createEmptyGrid, setRow, centerText } from "@/lib/teletext/renderer";
import { BLOCK } from "@/lib/teletext/graphics";

export async function generateEducationPage(pageNum: number): Promise<TeletextPage> {
  const grid = createEmptyGrid();

  if (pageNum === 400) {
    // Education Index
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "cyan", "black");
    setRow(grid, 4, centerText("EĞİTİM"), "cyan", "black");

    setRow(grid, 6, "  401  Üniversite Sınavları", "white", "black");
    setRow(grid, 7, "  402  Yabancı Dil Kursları", "white", "black");
    setRow(grid, 8, "  403  Online Eğitim", "white", "black");
    setRow(grid, 9, "  404  Burslar & Destekler", "white", "black");
    setRow(grid, 10, "  405  Eğitim Haberleri", "white", "black");

    for (let col = 2; col < 5; col++) {
      grid[6][col].link = 401;
      grid[7][col].link = 402;
      grid[8][col].link = 403;
      grid[9][col].link = 404;
      grid[10][col].link = 405;
    }

    setRow(grid, 12, BLOCK.HORIZONTAL.repeat(40), "cyan", "black");

    setRow(grid, 14, "  Yaklaşan Sınavlar:", "yellow", "black");
    setRow(grid, 16, "  ▪ YKS 2025 - Haziran", "green", "black");
    setRow(grid, 17, "  ▪ KPSS 2025 - Eylül", "green", "black");
    setRow(grid, 18, "  ▪ ALES 2025 - Mayıs", "green", "black");

    return {
      number: 400,
      title: "EĞİTİM",
      rows: grid,
      fastText: { red: 100, green: 401, yellow: 300, cyan: 800 },
    };
  }

  if (pageNum === 401) {
    // University Exams
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "yellow", "black");
    setRow(grid, 4, centerText("ÜNİVERSİTE SINAVLARI"), "yellow", "black");

    setRow(grid, 6, " YKS 2025 Takvimi:", "cyan", "black");
    setRow(grid, 8, " ▪ Başvuru: Şubat 2025", "white", "black");
    setRow(grid, 9, " ▪ TYT: Haziran 2025", "white", "black");
    setRow(grid, 10, " ▪ AYT: Haziran 2025", "white", "black");
    setRow(grid, 11, " ▪ YDT: Haziran 2025", "white", "black");

    setRow(grid, 13, " Tercih Dönemi:", "yellow", "black");
    setRow(grid, 14, " ▪ Temmuz 2025", "white", "black");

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

    setRow(grid, 19, " Başvurular için: turkiyeburslari.gov.tr", "magenta", "black");

    return {
      number: 404,
      title: "BURSLAR",
      rows: grid,
      fastText: { red: 400, green: 405, yellow: 403, cyan: 100 },
    };
  }

  if (pageNum === 405) {
    // Education News
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "red", "black");
    setRow(grid, 4, centerText("EĞİTİM HABERLERİ"), "red", "black");

    setRow(grid, 6, " Son Gelişmeler:", "yellow", "black");
    setRow(grid, 8, " ▪ YKS başvuru tarihleri açıklandı", "white", "black");
    setRow(grid, 10, " ▪ Yeni müfredat değişiklikleri", "white", "black");
    setRow(grid, 12, " ▪ Öğretmen atama takvimi", "white", "black");
    setRow(grid, 14, " ▪ Üniversite kontenjanları", "white", "black");

    setRow(grid, 17, " Detaylı haberler için: meb.gov.tr", "cyan", "black");

    return {
      number: 405,
      title: "EĞİTİM HABERLERİ",
      rows: grid,
      fastText: { red: 400, green: 401, yellow: 404, cyan: 100 },
    };
  }

  // Default - redirect to index
  return generateEducationPage(400);
}
