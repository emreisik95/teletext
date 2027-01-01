/**
 * Live sports data from ESPN's public JSON endpoints. They need no key but are
 * not documented, so every caller has to cope with a null result.
 */
const BASE = "https://site.api.espn.com/apis";
const TIMEOUT_MS = 6000;

export interface TableRow {
  rank: number;
  name: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalDifference: string;
  points: number;
  /** European place or relegation, when the league reports one. */
  zone: "champions" | "europe" | "relegation" | null;
}

export interface Match {
  /** ISO timestamp of the start. */
  startsAt: string;
  home: string;
  away: string;
  homeScore: string;
  awayScore: string;
  state: "pre" | "in" | "post";
  clock: string;
}

export interface Standing {
  rank: number;
  name: string;
  team?: string;
  points: string;
}

export interface BasketballRow {
  rank: number;
  name: string;
  won: number;
  lost: number;
  percentage: string;
}

export interface SportsEvent {
  name: string;
  startsAt: string;
  endsAt: string | null;
}

/** ESPN drops Turkish letters; these are the clubs' own spellings. */
const TEAM_NAMES: Record<string, string> = {
  Besiktas: "Beşiktaş",
  Fenerbahce: "Fenerbahçe",
  Kasimpasa: "Kasımpaşa",
  "Istanbul Basaksehir": "Başakşehir",
  "Istanbul BB": "Başakşehir",
  "Caykur Rizespor": "Rizespor",
  Goztepe: "Göztepe",
  Genclerbirligi: "Gençlerbirliği",
  Genclerbirli: "Gençlerbirliği",
  "Erzurum BB": "Erzurumspor",
  Eyupspor: "Eyüpspor",
  "Trail Blazers": "Blazers",
  Timberwolves: "Wolves",
  "Gaziantep FK": "Gaziantep",
  "Fatih Karagümrük": "Karagümrük",
  "Fatih Karagumruk": "Karagümrük",
};

function teamName(team: { displayName?: string; shortDisplayName?: string }): string {
  const full = team.displayName ?? "";
  const short = team.shortDisplayName ?? full;
  return TEAM_NAMES[full] ?? TEAM_NAMES[short] ?? short;
}

interface Stat {
  name: string;
  displayValue: string;
}

interface StandingsEntry {
  team?: { displayName?: string; shortDisplayName?: string };
  athlete?: { displayName?: string };
  note?: { description?: string };
  stats: Stat[];
}

interface StandingsResponse {
  children: { name: string; standings: { entries: StandingsEntry[] } }[];
}

interface ScoreboardResponse {
  events?: {
    name: string;
    date: string;
    endDate?: string;
    status?: { type?: { state?: string; shortDetail?: string }; displayClock?: string };
    competitions?: {
      status?: { type?: { state?: string }; displayClock?: string };
      competitors?: {
        homeAway?: string;
        score?: string;
        team?: { displayName?: string; shortDisplayName?: string };
      }[];
    }[];
  }[];
}

async function getJson<T>(path: string, revalidate: number): Promise<T | null> {
  try {
    const response = await fetch(`${BASE}${path}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.json()) as T;
  } catch (error) {
    console.error(`ESPN ${path}:`, error);
    return null;
  }
}

function stat(entry: StandingsEntry, name: string): string {
  return entry.stats.find((candidate) => candidate.name === name)?.displayValue ?? "0";
}

function zoneOf(note: string | undefined): TableRow["zone"] {
  if (!note) return null;
  if (/relegat/i.test(note)) return "relegation";
  if (/champions/i.test(note)) return "champions";
  return /europa|conference/i.test(note) ? "europe" : null;
}

export type League = "tur.1" | "eng.1";

export async function getLeagueTable(league: League): Promise<TableRow[] | null> {
  const data = await getJson<StandingsResponse>(`/v2/sports/soccer/${league}/standings`, 900);
  const entries = data?.children?.[0]?.standings?.entries;
  if (!entries?.length) return null;
  return entries
    .map((entry) => ({
      rank: Number(stat(entry, "rank")),
      name: teamName(entry.team ?? {}),
      played: Number(stat(entry, "gamesPlayed")),
      won: Number(stat(entry, "wins")),
      drawn: Number(stat(entry, "ties")),
      lost: Number(stat(entry, "losses")),
      goalDifference: stat(entry, "pointDifferential"),
      points: Number(stat(entry, "points")),
      zone: zoneOf(entry.note?.description),
    }))
    .sort((a, b) => a.rank - b.rank);
}

function toMatches(data: ScoreboardResponse | null): Match[] | null {
  if (!data) return null;
  return (data.events ?? [])
    .flatMap((event) => {
      const game = event.competitions?.[0];
      const home = game?.competitors?.find((side) => side.homeAway === "home");
      const away = game?.competitors?.find((side) => side.homeAway === "away");
      if (!home?.team || !away?.team) return [];
      const state = event.status?.type?.state ?? game?.status?.type?.state;
      return [
        {
          startsAt: event.date,
          home: teamName(home.team),
          away: teamName(away.team),
          homeScore: home.score ?? "",
          awayScore: away.score ?? "",
          state: state === "in" || state === "post" ? state : "pre",
          clock: event.status?.displayClock ?? game?.status?.displayClock ?? "",
        } satisfies Match,
      ];
    })
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

/** All matches of the given calendar months (YYYYMM), or null without an answer. */
export async function getMatches(
  league: League,
  months: string[],
  revalidate: number,
): Promise<Match[] | null> {
  const answers = await Promise.all(
    months.map((month) =>
      getJson<ScoreboardResponse>(
        `/site/v2/sports/soccer/${league}/scoreboard?dates=${month}&limit=200`,
        revalidate,
      ),
    ),
  );
  const known = answers.map(toMatches).filter((matches) => matches !== null);
  return known.length > 0 ? known.flat() : null;
}

/** Finished, running and today's matches, newest last. */
export function latestMatches(matches: Match[] | null, now: Date, limit: number): Match[] | null {
  const horizon = now.getTime() + 12 * 3_600_000;
  return matches && matches.filter((match) => Date.parse(match.startsAt) < horizon).slice(-limit);
}

export async function getNbaScores(): Promise<Match[] | null> {
  return toMatches(
    await getJson<ScoreboardResponse>("/site/v2/sports/basketball/nba/scoreboard", 60),
  );
}

export async function getNbaTable(): Promise<{ name: string; rows: BasketballRow[] }[] | null> {
  const data = await getJson<StandingsResponse>("/v2/sports/basketball/nba/standings", 3600);
  if (!data?.children?.length) return null;
  return data.children.map((conference) => ({
    name: /east/i.test(conference.name) ? "DOĞU KONFERANSI" : "BATI KONFERANSI",
    rows: conference.standings.entries
      .map((entry) => ({
        name: teamName(entry.team ?? {}),
        won: Number(stat(entry, "wins")),
        lost: Number(stat(entry, "losses")),
        percentage: stat(entry, "winPercent"),
      }))
      .sort((a, b) => parseFloat(b.percentage) - parseFloat(a.percentage) || b.won - a.won)
      .map((row, index) => ({ rank: index + 1, ...row })),
  }));
}

export async function getFormulaOne(): Promise<{
  drivers: Standing[];
  constructors: Standing[];
} | null> {
  const data = await getJson<StandingsResponse>("/v2/sports/racing/f1/standings", 3600);
  const [drivers, constructors] = data?.children ?? [];
  if (!drivers || !constructors) return null;
  return {
    drivers: drivers.standings.entries.map((entry) => ({
      rank: Number(stat(entry, "rank")),
      name: entry.athlete?.displayName ?? "",
      points: stat(entry, "championshipPts"),
    })),
    constructors: constructors.standings.entries.map((entry) => ({
      rank: Number(stat(entry, "rank")),
      name: entry.team?.displayName ?? "",
      points: stat(entry, "points"),
    })),
  };
}

/** Current or next events of a sport that is organised in tournaments. */
export async function getEvents(path: "racing/f1" | "tennis/atp" | "tennis/wta"): Promise<SportsEvent[]> {
  const data = await getJson<ScoreboardResponse>(`/site/v2/sports/${path}/scoreboard`, 3600);
  return (data?.events ?? []).map((event) => ({
    name: event.name.replace(/\s+presented by .*$/i, ""),
    startsAt: event.date,
    endsAt: event.endDate ?? null,
  }));
}
