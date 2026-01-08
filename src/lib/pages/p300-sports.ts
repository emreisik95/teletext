import { TeletextPage } from "@/types/teletext";
import { createEmptyGrid, setRow, centerText, padRight, wrapText } from "@/lib/teletext/renderer";
import { BLOCK } from "@/lib/teletext/graphics";
import { getTeletextNews, type TeletextNewsItem } from "@/lib/rss";

interface Team {
  name: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  points: number;
}

interface Match {
  home: string;
  away: string;
  homeScore?: number;
  awayScore?: number;
  time?: string;
  status: "scheduled" | "live" | "finished";
}

// Sample football data
const PREMIER_LEAGUE: Team[] = [
  { name: "Liverpool", played: 20, won: 14, drawn: 5, lost: 1, points: 47 },
  { name: "Arsenal", played: 20, won: 12, drawn: 6, lost: 2, points: 42 },
  { name: "Nottm Forest", played: 20, won: 12, drawn: 5, lost: 3, points: 41 },
  { name: "Chelsea", played: 20, won: 11, drawn: 5, lost: 4, points: 38 },
  { name: "Newcastle", played: 20, won: 10, drawn: 6, lost: 4, points: 36 },
  { name: "Man City", played: 20, won: 10, drawn: 4, lost: 6, points: 34 },
  { name: "Bournemouth", played: 20, won: 9, drawn: 6, lost: 5, points: 33 },
  { name: "Brighton", played: 20, won: 8, drawn: 7, lost: 5, points: 31 },
  { name: "Fulham", played: 20, won: 8, drawn: 6, lost: 6, points: 30 },
  { name: "Aston Villa", played: 20, won: 8, drawn: 5, lost: 7, points: 29 },
];

const UPCOMING_MATCHES: Match[] = [
  { home: "Liverpool", away: "Man United", time: "21:00", status: "scheduled" },
  { home: "Arsenal", away: "Tottenham", time: "18:30", status: "scheduled" },
  { home: "Chelsea", away: "Man City", time: "16:00", status: "scheduled" },
];

const LIVE_MATCHES: Match[] = [
  { home: "Newcastle", away: "Brighton", homeScore: 2, awayScore: 1, status: "live" },
];

// Sample F1 data
const F1_STANDINGS = [
  { driver: "Max Verstappen", team: "Red Bull", points: 437 },
  { driver: "Lando Norris", team: "McLaren", points: 374 },
  { driver: "Charles Leclerc", team: "Ferrari", points: 356 },
  { driver: "Oscar Piastri", team: "McLaren", points: 292 },
  { driver: "Carlos Sainz", team: "Ferrari", points: 290 },
];

export async function generateSportsPage(pageNum: number): Promise<TeletextPage> {
  const grid = createEmptyGrid();

  if (pageNum === 300) {
    // Sports Index
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "green", "black");
    setRow(grid, 5, centerText("SPOR ANA SAYFA"), "yellow", "black");

    setRow(grid, 7, "  310  Futbol - Premier Lig Puan Durumu", "white", "black");
    setRow(grid, 8, "  311  Futbol - Fikstür", "white", "black");
    setRow(grid, 9, "  312  Futbol - Canlı Skorlar", "white", "black");
    setRow(grid, 11, "  330  Basketbol", "white", "black");
    setRow(grid, 12, "  340  Tenis", "white", "black");
    setRow(grid, 13, "  350  Formula 1 - Sürücü Sıralaması", "white", "black");

    for (let col = 2; col < 5; col++) {
      grid[7][col].link = 310;
      grid[8][col].link = 311;
      grid[9][col].link = 312;
      grid[11][col].link = 330;
      grid[12][col].link = 340;
      grid[13][col].link = 350;
    }

    setRow(grid, 15, BLOCK.HORIZONTAL.repeat(40), "green", "black");
    setRow(grid, 17, "  Canlı skor güncellemeleri için", "cyan", "black");
    setRow(grid, 18, "  sayfa 312'yi ziyaret edin", "cyan", "black");

    return {
      number: 300,
      title: "SPOR",
      rows: grid,
      fastText: { red: 100, green: 310, yellow: 350, cyan: 101 },
    };
  }

  if (pageNum === 310 || pageNum === 311) {
    // Premier League Table
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "green", "black");
    setRow(grid, 4, centerText("PREMIER LIG PUAN DURUMU"), "yellow", "black");

    // Table header
    setRow(grid, 6, " #  Takım         O  G  B  M   P", "cyan", "black");
    setRow(grid, 7, BLOCK.HORIZONTAL.repeat(40), "cyan", "black");

    // Teams
    for (let i = 0; i < PREMIER_LEAGUE.length && i < 10; i++) {
      const team = PREMIER_LEAGUE[i];
      const pos = (i + 1).toString().padStart(2, " ");
      const name = padRight(team.name, 13);
      const row = `${pos}  ${name} ${team.played.toString().padStart(2)}  ${team.won.toString().padStart(2)}  ${team.drawn.toString().padStart(2)}  ${team.lost.toString().padStart(2)}  ${team.points.toString().padStart(2)}`;
      const color = i < 4 ? "green" : i < 6 ? "yellow" : "white";
      setRow(grid, 8 + i, row, color, "black");
    }

    setRow(grid, 20, " Şampiyonlar Ligi", "green", "black");
    setRow(grid, 21, " Avrupa Ligi", "yellow", "black");

    return {
      number: pageNum,
      title: "FUTBOL",
      rows: grid,
      fastText: { red: 300, green: 312, yellow: 350, cyan: 100 },
    };
  }

  if (pageNum === 312) {
    // Live Scores & Sports News
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "red", "black");
    setRow(grid, 4, centerText("SPOR HABERLERİ"), "yellow", "black");

    // Fetch real sports news
    let sportsNews: TeletextNewsItem[];
    try {
      sportsNews = await getTeletextNews('spor');
      if (!sportsNews || sportsNews.length === 0) {
        sportsNews = [];
      }
    } catch (error) {
      console.error('Error fetching sports news:', error);
      sportsNews = [];
    }

    let currentRow = 6;

    // Show RSS sports news
    if (sportsNews.length > 0) {
      setRow(grid, currentRow, " SON SPOR HABERLERİ", "cyan", "black");
      currentRow += 2;

      for (let i = 0; i < Math.min(sportsNews.length, 4) && currentRow < 18; i++) {
        const news = sportsNews[i];
        setRow(grid, currentRow, `${BLOCK.FULL} ${news.title.slice(0, 37)}`, "yellow", "black");
        currentRow++;

        // Short description
        const descLines = wrapText(news.description, 38).slice(0, 1);
        for (const line of descLines) {
          if (currentRow >= 18) break;
          setRow(grid, currentRow, `  ${line}`, "white", "black");
          currentRow++;
        }
        currentRow++;
      }
    }

    // Static upcoming matches section
    if (currentRow < 20) {
      setRow(grid, currentRow, " YAKIN MAÇLAR", "green", "black");
      currentRow += 2;

      for (const match of UPCOMING_MATCHES) {
        if (currentRow >= 23) break;
        const matchLine = `${padRight(match.home, 12)} vs ${match.away}`;
        setRow(grid, currentRow, ` ${matchLine}`, "white", "black");
        setRow(grid, currentRow, match.time || "", "cyan", "black", 34);
        currentRow++;
      }
    }

    return {
      number: 312,
      title: "SPOR HABERLERİ",
      rows: grid,
      fastText: { red: 300, green: 310, yellow: 350, cyan: 100 },
    };
  }

  if (pageNum === 330) {
    // Basketball
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "yellow", "black");
    setRow(grid, 5, centerText("BASKETBOL"), "yellow", "black");

    setRow(grid, 8, "  Euroleague Puan Durumu", "cyan", "black");
    setRow(grid, 10, "  1. Fenerbahçe Beko     16-6", "white", "black");
    setRow(grid, 11, "  2. Real Madrid         15-7", "white", "black");
    setRow(grid, 12, "  3. Panathinaikos       14-8", "white", "black");
    setRow(grid, 13, "  4. Monaco              14-8", "white", "black");
    setRow(grid, 14, "  5. Olympiacos          13-9", "white", "black");

    setRow(grid, 17, "  NBA Haberleri için sayfa 331", "green", "black");

    return {
      number: 330,
      title: "BASKETBOL",
      rows: grid,
      fastText: { red: 300, green: 310, yellow: 350, cyan: 100 },
    };
  }

  if (pageNum === 340) {
    // Tennis
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "yellow", "black");
    setRow(grid, 5, centerText("TENİS"), "yellow", "black");

    setRow(grid, 8, "  ATP Dünya Sıralaması", "cyan", "black");
    setRow(grid, 10, "  1. Jannik Sinner      11830 puan", "white", "black");
    setRow(grid, 11, "  2. Alexander Zverev    7635 puan", "white", "black");
    setRow(grid, 12, "  3. Carlos Alcaraz      7010 puan", "white", "black");
    setRow(grid, 13, "  4. Taylor Fritz        5350 puan", "white", "black");
    setRow(grid, 14, "  5. Daniil Medvedev     5030 puan", "white", "black");

    setRow(grid, 17, "  Yaklaşan Turnuvalar", "green", "black");
    setRow(grid, 19, "  Australian Open - 12-26 Ocak", "yellow", "black");

    return {
      number: 340,
      title: "TENİS",
      rows: grid,
      fastText: { red: 300, green: 310, yellow: 350, cyan: 100 },
    };
  }

  if (pageNum === 350) {
    // F1
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "red", "black");
    setRow(grid, 4, centerText("FORMULA 1 - 2024 SEZON SONU"), "yellow", "black");

    setRow(grid, 6, "  Sürücüler Şampiyonası", "cyan", "black");
    setRow(grid, 7, BLOCK.HORIZONTAL.repeat(40), "cyan", "black");

    for (let i = 0; i < F1_STANDINGS.length; i++) {
      const driver = F1_STANDINGS[i];
      const pos = (i + 1).toString().padStart(2, " ");
      const row = `${pos}. ${padRight(driver.driver, 18)} ${padRight(driver.team, 10)} ${driver.points}`;
      const color = i === 0 ? "yellow" : "white";
      setRow(grid, 8 + i, ` ${row}`, color, "black");
    }

    setRow(grid, 15, BLOCK.HORIZONTAL.repeat(40), "red", "black");
    setRow(grid, 17, "  2025 Sezonu Mart'ta başlıyor", "green", "black");
    setRow(grid, 19, "  Takımlar Şampiyonası: McLaren", "cyan", "black");

    return {
      number: 350,
      title: "FORMULA 1",
      rows: grid,
      fastText: { red: 300, green: 310, yellow: 330, cyan: 100 },
    };
  }

  // Default sports page
  return {
    number: pageNum,
    title: "SPOR",
    rows: grid,
    fastText: { red: 300, green: 310, yellow: 350, cyan: 100 },
  };
}
