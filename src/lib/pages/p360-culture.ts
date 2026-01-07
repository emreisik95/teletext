import { TeletextPage } from "@/types/teletext";
import { createEmptyGrid, setRow, centerText } from "@/lib/teletext/renderer";
import { BLOCK } from "@/lib/teletext/graphics";

export async function generateCulturePage(pageNum: number): Promise<TeletextPage> {
  const grid = createEmptyGrid();

  if (pageNum === 360) {
    // Culture Index
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "magenta", "black");
    setRow(grid, 4, centerText("KÜLTÜR - SANAT"), "magenta", "black");

    setRow(grid, 6, "  361  Sinema - Vizyondakiler", "white", "black");
    setRow(grid, 7, "  362  Tiyatro", "white", "black");
    setRow(grid, 8, "  363  Müzeler & Sergiler", "white", "black");
    setRow(grid, 9, "  364  Konserler", "white", "black");
    setRow(grid, 10, "  365  Kitap Önerileri", "white", "black");

    for (let col = 2; col < 5; col++) {
      grid[6][col].link = 361;
      grid[7][col].link = 362;
      grid[8][col].link = 363;
      grid[9][col].link = 364;
      grid[10][col].link = 365;
    }

    setRow(grid, 12, BLOCK.HORIZONTAL.repeat(40), "magenta", "black");

    setRow(grid, 14, "  Bu Hafta Vizyonda:", "yellow", "black");
    setRow(grid, 16, "  ▪ Mufasa: Aslan Kral", "cyan", "black");
    setRow(grid, 17, "  ▪ Sonic 3", "cyan", "black");
    setRow(grid, 18, "  ▪ Nosferatu", "cyan", "black");

    return {
      number: 360,
      title: "KÜLTÜR-SANAT",
      rows: grid,
      fastText: { red: 100, green: 361, yellow: 300, cyan: 800 },
    };
  }

  if (pageNum === 361) {
    // Cinema
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "yellow", "black");
    setRow(grid, 4, centerText("SİNEMA - VİZYONDAKİLER"), "yellow", "black");

    setRow(grid, 6, " Bu Hafta Vizyona Girenler:", "cyan", "black");
    setRow(grid, 8, " ▪ Mufasa: Aslan Kral", "white", "black");
    setRow(grid, 9, "   Animasyon | Disney | 7+", "green", "black");
    setRow(grid, 11, " ▪ Sonic 3", "white", "black");
    setRow(grid, 12, "   Aksiyon/Komedi | Paramount", "green", "black");
    setRow(grid, 14, " ▪ Nosferatu", "white", "black");
    setRow(grid, 15, "   Korku | 18+", "green", "black");
    setRow(grid, 17, " ▪ Babygirl", "white", "black");
    setRow(grid, 18, "   Drama | 18+", "green", "black");

    setRow(grid, 21, " Film detayları için: 362", "magenta", "black");

    return {
      number: 361,
      title: "SİNEMA",
      rows: grid,
      fastText: { red: 360, green: 362, yellow: 300, cyan: 100 },
    };
  }

  if (pageNum === 362) {
    // Theater
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "red", "black");
    setRow(grid, 4, centerText("TİYATRO"), "red", "black");

    setRow(grid, 6, " İstanbul Devlet Tiyatrosu:", "yellow", "black");
    setRow(grid, 8, " ▪ Bir Delinin Hatıra Defteri", "white", "black");
    setRow(grid, 9, " ▪ Lüküs Hayat", "white", "black");
    setRow(grid, 10, " ▪ Hamlet", "white", "black");

    setRow(grid, 12, " Ankara Devlet Tiyatrosu:", "yellow", "black");
    setRow(grid, 14, " ▪ Tartuffe", "white", "black");
    setRow(grid, 15, " ▪ Othello", "white", "black");

    setRow(grid, 18, " Bilet için: biletinial.com", "cyan", "black");

    return {
      number: 362,
      title: "TİYATRO",
      rows: grid,
      fastText: { red: 360, green: 363, yellow: 361, cyan: 100 },
    };
  }

  if (pageNum === 363) {
    // Museums
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "cyan", "black");
    setRow(grid, 4, centerText("MÜZELER & SERGİLER"), "cyan", "black");

    setRow(grid, 6, " İstanbul:", "yellow", "black");
    setRow(grid, 7, " ▪ İstanbul Modern - Yeni Bina", "white", "black");
    setRow(grid, 8, " ▪ Pera Müzesi - Anadolu Ağırlıkları", "white", "black");
    setRow(grid, 9, " ▪ Sakıp Sabancı Müzesi", "white", "black");

    setRow(grid, 11, " Ankara:", "yellow", "black");
    setRow(grid, 12, " ▪ Anadolu Medeniyetleri Müzesi", "white", "black");
    setRow(grid, 13, " ▪ Anıtkabir", "white", "black");

    setRow(grid, 15, " İzmir:", "yellow", "black");
    setRow(grid, 16, " ▪ İzmir Arkeoloji Müzesi", "white", "black");
    setRow(grid, 17, " ▪ Efes Müzesi", "white", "black");

    return {
      number: 363,
      title: "MÜZELER",
      rows: grid,
      fastText: { red: 360, green: 364, yellow: 362, cyan: 100 },
    };
  }

  if (pageNum === 364) {
    // Concerts
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "green", "black");
    setRow(grid, 4, centerText("KONSERLER"), "green", "black");

    setRow(grid, 6, " Ocak 2025 Konserleri:", "yellow", "black");
    setRow(grid, 8, " ▪ 10 Ocak - Tarkan | İstanbul", "white", "black");
    setRow(grid, 9, " ▪ 15 Ocak - Sezen Aksu | Ankara", "white", "black");
    setRow(grid, 10, " ▪ 20 Ocak - Mor ve Ötesi | İzmir", "white", "black");
    setRow(grid, 11, " ▪ 25 Ocak - Duman | İstanbul", "white", "black");

    setRow(grid, 13, " Klasik Müzik:", "cyan", "black");
    setRow(grid, 15, " ▪ 12 Ocak - CSO | Ankara", "white", "black");
    setRow(grid, 16, " ▪ 18 Ocak - Borusan | İstanbul", "white", "black");

    setRow(grid, 19, " Bilet: biletix.com", "magenta", "black");

    return {
      number: 364,
      title: "KONSERLER",
      rows: grid,
      fastText: { red: 360, green: 365, yellow: 363, cyan: 100 },
    };
  }

  if (pageNum === 365) {
    // Books
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "yellow", "black");
    setRow(grid, 4, centerText("KİTAP ÖNERİLERİ"), "yellow", "black");

    setRow(grid, 6, " Çok Satanlar:", "cyan", "black");
    setRow(grid, 8, " 1. Kürk Mantolu Madonna - S. Ali", "white", "black");
    setRow(grid, 9, " 2. İnce Memed - Y. Kemal", "white", "black");
    setRow(grid, 10, " 3. Tutunamayanlar - O. Atay", "white", "black");
    setRow(grid, 11, " 4. Beyaz Gemi - C. Aytmatov", "white", "black");
    setRow(grid, 12, " 5. Suç ve Ceza - Dostoyevski", "white", "black");

    setRow(grid, 14, " Yeni Çıkanlar:", "green", "black");
    setRow(grid, 16, " ▪ Günümüz Türk Edebiyatı'ndan", "white", "black");
    setRow(grid, 17, "   seçme yeni romanlar", "white", "black");

    return {
      number: 365,
      title: "KİTAPLAR",
      rows: grid,
      fastText: { red: 360, green: 361, yellow: 364, cyan: 100 },
    };
  }

  // Default - redirect to index
  return generateCulturePage(360);
}
