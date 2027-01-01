import { getNews } from "@/lib/data/news";
import {
  getEvents,
  getFormulaOne,
  getLeagueTable,
  getMatches,
  getNbaScores,
  getNbaTable,
  latestMatches,
} from "@/lib/data/sports";
import { getWeather, TURKISH_CITIES, WORLD_CITIES } from "@/lib/data/weather";
import { monthKeys } from "@/lib/teletext/time";
import type { TeletextPage } from "@/types/teletext";
import { HOME_PAGE, NEWS_SECTIONS } from "./directory";
import { melodyIndexPage, melodyPage } from "./melodies";
import { newsArticlePage, newsListPage } from "./news";
import {
  fixturesPage,
  formulaOnePage,
  leagueTablePage,
  nbaTablePage,
  scoresPage,
  sportsIndexPage,
  tennisPage,
} from "./sports";
import { homePage, staticPage } from "./static";
import { forecastPage, turkeyWeatherPage, worldWeatherPage } from "./weather";

async function newsPage(number: number): Promise<TeletextPage | null> {
  for (const section of NEWS_SECTIONS) {
    const index = number - section.firstArticle;
    const isArticle = index >= 0 && index < section.articles;
    if (number !== section.page && !isArticle) continue;
    const items = await getNews(section.category);
    return isArticle ? newsArticlePage(section, items, index) : newsListPage(section, items);
  }
  return null;
}

async function livePage(number: number): Promise<TeletextPage | null> {
  switch (number) {
    case 180:
      return turkeyWeatherPage(await getWeather(TURKISH_CITIES));
    case 181:
      return forecastPage(await getWeather(TURKISH_CITIES));
    case 182:
      return worldWeatherPage(await getWeather(WORLD_CITIES));
    case 300:
      return sportsIndexPage();
    case 310:
      return leagueTablePage(310, "SÜPER LİG PUAN DURUMU", "SÜPER LİG", await getLeagueTable("tur.1"));
    case 311: {
      const now = new Date();
      const [, current, next] = monthKeys(now);
      return fixturesPage(await getMatches("tur.1", [current, next], 900), now);
    }
    case 312: {
      const now = new Date();
      const months = monthKeys(now).slice(0, 2);
      const [superLig, premierLeague] = await Promise.all([
        getMatches("tur.1", months, 60),
        getMatches("eng.1", months, 60),
      ]);
      return scoresPage(312, "CANLI SKORLAR", "SKORLAR", [
        { heading: "SÜPER LİG", matches: latestMatches(superLig, now, 9) },
        { heading: "PREMIER LİG", matches: latestMatches(premierLeague, now, 6) },
      ]);
    }
    case 315:
      return leagueTablePage(315, "PREMIER LİG PUAN DURUMU", "PREMIER", await getLeagueTable("eng.1"));
    case 330:
      return nbaTablePage(await getNbaTable());
    case 331:
      return scoresPage(331, "NBA SKORLARI", "NBA", [
        { heading: "GÜNÜN MAÇLARI", matches: await getNbaScores() },
      ]);
    case 340: {
      const [atp, wta] = await Promise.all([getEvents("tennis/atp"), getEvents("tennis/wta")]);
      return tennisPage(atp, wta);
    }
    case 350:
    case 351: {
      const [standings, races] = await Promise.all([getFormulaOne(), getEvents("racing/f1")]);
      const table = number === 350 ? standings?.drivers : standings?.constructors;
      return formulaOnePage(number, table ?? null, races[0]);
    }
    default:
      return null;
  }
}

/** Builds a page from live data, or returns null when it is not broadcast. */
export async function getPage(number: number): Promise<TeletextPage | null> {
  if (number === HOME_PAGE) return homePage((await getNews("gundem"))[0]);
  if (number === 700) return melodyIndexPage();
  if (number > 700 && number < 800) return melodyPage(number);
  return staticPage(number) ?? (await livePage(number)) ?? newsPage(number);
}
