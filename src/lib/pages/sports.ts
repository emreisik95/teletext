import type {
  BasketballRow,
  Match,
  SportsEvent,
  Standing,
  TableRow,
} from "@/lib/data/sports";
import { definePage, fitText, SubpageBuilder } from "@/lib/teletext/builder";
import { clockTime, longDate, numericDate, shortDate } from "@/lib/teletext/time";
import type { FastTextLink, TeletextColor, TeletextPage } from "@/types/teletext";
import { chunk, pageCounter, unavailable } from "./shared";

const FAST_TEXT: FastTextLink[] = [
  { label: "Spor", page: 300 },
  { label: "Süper Lig", page: 310 },
  { label: "Skorlar", page: 312 },
  { label: "Ana sayfa", page: 100 },
];

const ROWS_PER_PAGE = 18;

function sportsPage(title: string): SubpageBuilder {
  return new SubpageBuilder().banner(1, title, "blue", "green");
}

export function sportsIndexPage(): TeletextPage {
  const page = sportsPage("SPOR");
  page
    .entry(5, 301, "Spor haberleri")
    .text(7, "FUTBOL", "cyan")
    .entry(8, 310, "Süper Lig puan durumu")
    .entry(9, 311, "Süper Lig fikstürü")
    .entry(10, 312, "Canlı skorlar ve sonuçlar")
    .entry(11, 315, "Premier Lig puan durumu")
    .text(13, "BASKETBOL", "cyan")
    .entry(14, 330, "NBA puan durumu")
    .entry(15, 331, "NBA skorları")
    .text(17, "DİĞER", "cyan")
    .entry(18, 340, "Tenis turnuvaları")
    .entry(19, 350, "Formula 1 sürücüler")
    .entry(20, 351, "Formula 1 takımlar")
    .text(22, "Puan durumu ve skorlar: ESPN", "green")
    .text(23, "Sayfa numarasını tuşlayın", "green");
  return definePage(300, "SPOR", page, [
    { label: "Ana sayfa", page: 100 },
    { label: "Haberler", page: 301 },
    { label: "Süper Lig", page: 310 },
    { label: "Skorlar", page: 312 },
  ]);
}

const ZONE_COLORS: Record<NonNullable<TableRow["zone"]>, TeletextColor> = {
  champions: "green",
  europe: "cyan",
  relegation: "red",
};

export function leagueTablePage(
  number: number,
  title: string,
  banner: string,
  table: TableRow[] | null,
): TeletextPage {
  if (!table) return definePage(number, title, unavailable(sportsPage(banner)), FAST_TEXT);

  const size = table.length <= ROWS_PER_PAGE ? ROWS_PER_PAGE : Math.ceil(table.length / 2);
  const groups = chunk(table, size);
  const subpages = groups.map((rows, index) => {
    const page = sportsPage(banner);
    page.line(5, [{ text: "    TAKIM          O  G  B  M  AV  P", fg: "yellow", col: 1 }]);
    if (groups.length > 1) pageCounter(page, index, groups.length);
    rows.forEach((row, offset) => {
      const cells = [
        String(row.rank).padStart(2),
        ` ${row.name.slice(0, 14).padEnd(14)}`,
        String(row.played).padStart(3),
        String(row.won).padStart(3),
        String(row.drawn).padStart(3),
        String(row.lost).padStart(3),
        row.goalDifference.padStart(4),
        String(row.points).padStart(3),
      ];
      page.text(6 + offset, cells.join(""), row.zone ? ZONE_COLORS[row.zone] : "white");
    });
    return page;
  });
  return definePage(number, title, subpages, FAST_TEXT);
}

export function fixturesPage(matches: Match[] | null, now: Date): TeletextPage {
  const title = "SÜPER LİG FİKSTÜRÜ";
  if (!matches) return definePage(311, title, unavailable(sportsPage("FİKSTÜR")), FAST_TEXT);

  const upcoming = matches
    .filter((match) => match.state === "pre" && new Date(match.startsAt) > now)
    .slice(0, 36);
  if (upcoming.length === 0) {
    const page = sportsPage("FİKSTÜR").center(11, "Açıklanmış maç yok", "yellow");
    return definePage(311, title, page, FAST_TEXT);
  }

  const pages: SubpageBuilder[] = [];
  let row = Infinity;
  let day = "";
  for (const match of upcoming) {
    const start = new Date(match.startsAt);
    const matchDay = longDate(start);
    const needed = matchDay === day ? 1 : row > 5 ? 3 : 2;
    if (row + needed - 1 > 23) {
      pages.push(sportsPage("FİKSTÜR"));
      row = 5;
      day = "";
    }
    if (matchDay !== day) {
      if (row > 5) row += 1;
      pages[pages.length - 1].text(row++, matchDay, "yellow");
      day = matchDay;
    }
    pages[pages.length - 1].line(row++, [
      { text: clockTime(start), fg: "cyan", col: 1 },
      { text: `${match.home} - ${match.away}`, fg: "white", col: 8 },
    ]);
  }
  pages.forEach((page, index) => pageCounter(page, index, pages.length));
  return definePage(311, title, pages, FAST_TEXT);
}

function scoreRows(page: SubpageBuilder, top: number, heading: string, matches: Match[]): number {
  page.text(top, heading, "yellow");
  const scoreOf = (match: Match) =>
    match.state === "pre" ? "-" : `${match.homeScore}-${match.awayScore}`;
  const scoreWidth = Math.max(3, ...matches.map((match) => scoreOf(match).length));
  const scoreCol = 16;
  const awayCol = scoreCol + scoreWidth + 1;
  const noteCol = 35;

  let row = top + 1;
  for (const match of matches) {
    if (row > 22) break;
    const start = new Date(match.startsAt);
    const live = match.state === "in";
    const score = scoreOf(match);
    const centred = score.padStart(Math.ceil((scoreWidth + score.length) / 2)).padEnd(scoreWidth);
    const note = live ? match.clock : match.state === "post" ? numericDate(start) : clockTime(start);
    page.line(row++, [
      { text: match.home.slice(0, 14).padStart(14), fg: live ? "green" : "white", col: 1 },
      { text: centred, fg: "yellow", col: scoreCol },
      { text: match.away.slice(0, noteCol - 1 - awayCol), fg: live ? "green" : "white", col: awayCol },
      { text: note.slice(0, 5), fg: "cyan", col: noteCol },
    ]);
  }
  return row;
}

export function scoresPage(
  number: number,
  title: string,
  banner: string,
  groups: { heading: string; matches: Match[] | null }[],
): TeletextPage {
  const page = sportsPage(banner);
  const available = groups.filter((group) => group.matches !== null);
  if (available.length === 0) return definePage(number, title, unavailable(page), FAST_TEXT);

  let row = 5;
  for (const { heading, matches } of available) {
    if (row > 20) break;
    if (matches?.length) {
      row = scoreRows(page, row, heading, matches) + 1;
    } else {
      page.text(row, heading, "yellow").text(row + 1, "Bugün maç yok");
      row += 3;
    }
  }
  if (page.isFree(23)) page.text(23, "Sayfa her dakika yenilenir", "green");
  return definePage(number, title, page, FAST_TEXT);
}

export function nbaTablePage(
  conferences: { name: string; rows: BasketballRow[] }[] | null,
): TeletextPage {
  const title = "NBA PUAN DURUMU";
  if (!conferences) return definePage(330, title, unavailable(sportsPage("NBA")), FAST_TEXT);
  const subpages = conferences.map((conference, index) => {
    const page = sportsPage("NBA");
    pageCounter(page, index, conferences.length);
    page.line(5, [
      { text: conference.name, fg: "yellow", col: 1 },
      { text: "G   M   YÜZDE", fg: "yellow", col: 23 },
    ]);
    conference.rows.forEach((row, offset) => {
      const cells = [
        String(row.rank).padStart(2),
        ` ${row.name.slice(0, 16).padEnd(16)}`,
        String(row.won).padStart(4),
        String(row.lost).padStart(4),
        row.percentage.padStart(7),
      ];
      page.text(7 + offset, cells.join(""), row.rank <= 6 ? "green" : row.rank <= 10 ? "cyan" : "white");
    });
    return page;
  });
  return definePage(330, title, subpages, FAST_TEXT);
}

export function tennisPage(atp: SportsEvent[], wta: SportsEvent[]): TeletextPage {
  const page = sportsPage("TENİS");
  const tours = [
    { heading: "ERKEKLER (ATP)", events: atp },
    { heading: "KADINLAR (WTA)", events: wta },
  ];
  if (atp.length + wta.length === 0) {
    page.center(11, "Bu hafta turnuva yok", "yellow");
    return definePage(340, "TENİS", page, FAST_TEXT);
  }
  let row = 5;
  for (const { heading, events } of tours) {
    page.text(row++, heading, "yellow");
    if (events.length === 0) page.text(row++, "Bu hafta turnuva yok");
    for (const event of events.slice(0, 3)) {
      const end = event.endsAt ? ` - ${shortDate(new Date(event.endsAt))}` : "";
      page.text(row++, fitText(event.name, 38));
      page.text(row++, `${shortDate(new Date(event.startsAt))}${end}`, "cyan");
    }
    row += 1;
  }
  return definePage(340, "TENİS", page, FAST_TEXT);
}

export function formulaOnePage(
  number: 350 | 351,
  standings: Standing[] | null,
  nextRace: SportsEvent | undefined,
): TeletextPage {
  const title = number === 350 ? "FORMULA 1 SÜRÜCÜLER" : "FORMULA 1 TAKIMLAR";
  const page = sportsPage("FORMULA 1");
  const fastText: FastTextLink[] = [
    { label: "Spor", page: 300 },
    { label: "Sürücüler", page: 350 },
    { label: "Takımlar", page: 351 },
    { label: "Ana sayfa", page: 100 },
  ];
  if (!standings) return definePage(number, title, unavailable(page), fastText);

  page.line(5, [
    { text: number === 350 ? "SÜRÜCÜLER" : "TAKIMLAR", fg: "yellow", col: 1 },
    { text: "PUAN", fg: "yellow", col: 32 },
  ]);
  standings.slice(0, 14).forEach((entry, offset) => {
    const text = `${String(entry.rank).padStart(2)} ${entry.name.slice(0, 26).padEnd(27)}${entry.points.padStart(5)}`;
    page.text(6 + offset, text, offset === 0 ? "green" : offset % 2 ? "cyan" : "white");
  });
  if (nextRace) {
    page.text(21, "SIRADAKİ YARIŞ", "yellow");
    page.line(22, [
      { text: shortDate(new Date(nextRace.startsAt)), fg: "cyan", col: 1 },
      { text: fitText(nextRace.name, 30), fg: "white", col: 9 },
    ]);
  }
  return definePage(number, title, page, fastText);
}
