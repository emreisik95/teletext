import { TeletextPage } from "@/types/teletext";
import { createEmptyGrid, setRow, centerText, wrapText } from "@/lib/teletext/renderer";
import { BLOCK } from "@/lib/teletext/graphics";

export async function generateNostalgiaPage(pageNum: number): Promise<TeletextPage> {
  const grid = createEmptyGrid();

  if (pageNum === 800) {
    // Nostalgia Index
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "magenta", "black");
    setRow(grid, 4, centerText("NOSTALJI & TARIH"), "magenta", "black");

    setRow(grid, 6, "  801  Teletext Nedir?", "white", "black");
    setRow(grid, 7, "  802  Teletext Tarihi", "white", "black");
    setRow(grid, 8, "  803  90'lar Nostaljisi", "white", "black");
    setRow(grid, 9, "  804  Eski TV Programlari", "white", "black");
    setRow(grid, 10, "  805  Teletext Sanati", "white", "black");

    for (let col = 2; col < 5; col++) {
      grid[6][col].link = 801;
      grid[7][col].link = 802;
      grid[8][col].link = 803;
      grid[9][col].link = 804;
      grid[10][col].link = 805;
    }

    setRow(grid, 12, BLOCK.HORIZONTAL.repeat(40), "magenta", "black");

    // ASCII art TELEGUN logo
    setRow(grid, 14, centerText("TELEGUN"), "yellow", "black");
    setRow(grid, 16, centerText("█▀█ █▀▀ █   █▀▀ █▀▀ █ █ █▄ █"), "red", "black");
    setRow(grid, 17, centerText("█▀▄ █▀▀ █   █▀▀ █ █ █ █ █ ▀█"), "red", "black");

    setRow(grid, 20, centerText("Teletext - 1990'lardan beri"), "cyan", "black");

    return {
      number: 800,
      title: "NOSTALJI",
      rows: grid,
      fastText: { red: 100, green: 801, yellow: 300, cyan: 700 },
    };
  }

  if (pageNum === 801) {
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "cyan", "black");
    setRow(grid, 4, centerText("TELETEXT NEDİR?"), "cyan", "black");

    const text = `Teletext, televizyon sinyalinin boş satırlarını kullanarak metin ve basit grafik bilgilerini yayınlayan bir teknolojidir. 1970'lerde İngiltere'de BBC tarafından Ceefax adıyla geliştirilmiştir.

Türkiye'de TRT, 1990'ların başından itibaren teletext yayını yapmaya başlamıştır. Kullanıcılar kumandadaki sayısal tuşlarla sayfa numarası girerek haberlere, spor sonuçlarına, hava durumuna ve daha fazlasına erişebiliyordu.

Teletext, internetin yaygınlaşmasından önce evlere anlık bilgi ulaştırmanın en etkili yollarından biriydi.`;

    const lines = wrapText(text, 38);
    let row = 6;
    for (const line of lines) {
      if (row >= 22) break;
      setRow(grid, row, ` ${line}`, "white", "black");
      row++;
    }

    return {
      number: 801,
      title: "TELETEXT NEDİR?",
      rows: grid,
      fastText: { red: 800, green: 802, yellow: 100, cyan: 700 },
    };
  }

  if (pageNum === 802) {
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "red", "black");
    setRow(grid, 4, centerText("TELETEXT TARIHI"), "red", "black");

    setRow(grid, 6, " 1974 - BBC Ceefax basladi", "yellow", "black");
    setRow(grid, 8, " 1990 - Turkiye'de teletext", "white", "black");
    setRow(grid, 9, " 1992 - Spor sayfalari eklendi", "white", "black");
    setRow(grid, 10, " 1995 - Zil sesleri bolumu acildi", "white", "black");
    setRow(grid, 11, " 1998 - Gunluk 100.000 kullanici", "white", "black");
    setRow(grid, 13, " 2005 - Internet yayginlasti", "cyan", "black");
    setRow(grid, 14, " 2010 - Kullanim azalmaya basladi", "cyan", "black");
    setRow(grid, 16, " 2020 - Dijital nostalji donemi", "magenta", "black");

    setRow(grid, 18, BLOCK.HORIZONTAL.repeat(40), "red", "black");
    setRow(grid, 20, " Teletext, nesiller boyu bilgi", "green", "black");
    setRow(grid, 21, " kaynagi olarak hizmet vermistir.", "green", "black");

    return {
      number: 802,
      title: "TARIH",
      rows: grid,
      fastText: { red: 800, green: 803, yellow: 801, cyan: 700 },
    };
  }

  if (pageNum === 803) {
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "yellow", "black");
    setRow(grid, 4, centerText("90'LAR NOSTALJİSİ"), "yellow", "black");

    setRow(grid, 6, " ♪ Walkman ve kasetçalarlar", "cyan", "black");
    setRow(grid, 7, " ♪ VHS kasetleri kiralama", "cyan", "black");
    setRow(grid, 8, " ♪ Atari ve Nintendo oyunları", "cyan", "black");
    setRow(grid, 9, " ♪ Dial-up internet sesi", "cyan", "black");
    setRow(grid, 10, " ♪ Nokia 3310 ve yılan oyunu", "cyan", "black");
    setRow(grid, 11, " ♪ Tamagotchi beslemek", "cyan", "black");
    setRow(grid, 12, " ♪ Pog ve smaç kartları", "cyan", "black");

    setRow(grid, 14, BLOCK.HORIZONTAL.repeat(40), "yellow", "black");

    setRow(grid, 16, " TV Anıları:", "green", "black");
    setRow(grid, 17, " - Çizgi filmler sabah 7'de", "white", "black");
    setRow(grid, 18, " - Yayın akışı için teletext", "white", "black");
    setRow(grid, 19, " - Tek kanallı günler", "white", "black");
    setRow(grid, 20, " - Renkli TV heyecanı", "white", "black");

    return {
      number: 803,
      title: "90'LAR",
      rows: grid,
      fastText: { red: 800, green: 804, yellow: 802, cyan: 700 },
    };
  }

  if (pageNum === 804) {
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "green", "black");
    setRow(grid, 4, centerText("ESKİ TV PROGRAMLARI"), "green", "black");

    setRow(grid, 6, " Unutulmaz Programlar:", "yellow", "black");
    setRow(grid, 8, " ▪ Bizimkiler (1989-2002)", "white", "black");
    setRow(grid, 9, " ▪ Çocuklar Duymasın", "white", "black");
    setRow(grid, 10, " ▪ Süper Baba", "white", "black");
    setRow(grid, 11, " ▪ Dadı", "white", "black");
    setRow(grid, 12, " ▪ İkinci Bahar", "white", "black");

    setRow(grid, 14, " Çizgi Filmler:", "cyan", "black");
    setRow(grid, 15, " ▪ Ninja Kaplumbağalar", "white", "black");
    setRow(grid, 16, " ▪ Tom ve Jerry", "white", "black");
    setRow(grid, 17, " ▪ Transformers", "white", "black");
    setRow(grid, 18, " ▪ Voltron", "white", "black");

    setRow(grid, 20, " Hepsini teletext'ten takip ettik!", "magenta", "black");

    return {
      number: 804,
      title: "TV PROGRAMLARI",
      rows: grid,
      fastText: { red: 800, green: 805, yellow: 803, cyan: 700 },
    };
  }

  if (pageNum === 805) {
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "magenta", "black");
    setRow(grid, 4, centerText("TELETEXT SANATI"), "magenta", "black");

    // ASCII art examples
    setRow(grid, 6, "   ╔════════════════════════╗", "cyan", "black");
    setRow(grid, 7, "   ║  ▄▄▄▄▄ ▄▄▄▄▄ ▄▄▄▄▄    ║", "cyan", "black");
    setRow(grid, 8, "   ║    █   █   █   █      ║", "yellow", "black");
    setRow(grid, 9, "   ║    █   █▀▀▀▀   █      ║", "yellow", "black");
    setRow(grid, 10, "   ║    █   █   █   █      ║", "yellow", "black");
    setRow(grid, 11, "   ╚════════════════════════╝", "cyan", "black");

    setRow(grid, 13, "   Block karakterlerle sanat:", "green", "black");

    // Simple pixel art
    setRow(grid, 15, "        ▄█████▄", "red", "black");
    setRow(grid, 16, "       ██     ██", "red", "black");
    setRow(grid, 17, "       █ ▀▄▄▀ █", "red", "black");
    setRow(grid, 18, "        ▀█████▀", "red", "black");

    setRow(grid, 20, "   40x25 karakterle sınırsız", "white", "black");
    setRow(grid, 21, "   yaratıcılık!", "white", "black");

    return {
      number: 805,
      title: "TELETEXT SANATI",
      rows: grid,
      fastText: { red: 800, green: 801, yellow: 804, cyan: 700 },
    };
  }

  // Default - redirect to index
  return generateNostalgiaPage(800);
}
