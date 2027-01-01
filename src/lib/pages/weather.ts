import type { CityWeather } from "@/lib/data/weather";
import { definePage, Segment, SubpageBuilder } from "@/lib/teletext/builder";
import { dotsToMosaic } from "@/lib/teletext/font";
import { shortDate, shortWeekday } from "@/lib/teletext/time";
import type { FastTextLink, TeletextPage } from "@/types/teletext";
import { chunk, pageCounter, unavailable } from "./shared";

const FAST_TEXT: FastTextLink[] = [
  { label: "Türkiye", page: 180 },
  { label: "5 günlük", page: 181 },
  { label: "Dünya", page: 182 },
  { label: "Ana sayfa", page: 100 },
];

type Point = readonly [lon: number, lat: number];

/** Simplified outline of Türkiye, clockwise from the Greek border. */
const OUTLINE: Point[] = [
  [26.05, 40.73], [26.35, 41.25], [26.55, 41.83], [27.0, 42.05], [28.03, 41.98], [28.1, 41.6],
  [28.7, 41.33], [29.1, 41.23], [30.2, 41.2], [31.15, 41.1], [31.4, 41.3], [31.8, 41.46],
  [32.4, 41.76], [33.0, 41.9], [33.75, 41.98], [34.6, 41.97], [35.15, 42.05], [35.2, 41.8],
  [35.5, 41.63], [36.0, 41.73], [36.35, 41.3], [36.65, 41.38], [37.3, 41.13], [37.9, 41.0],
  [38.4, 40.93], [39.7, 41.0], [40.5, 41.04], [41.45, 41.42], [41.6, 41.52], [42.5, 41.45],
  [43.45, 41.12], [43.6, 40.6], [43.7, 40.1], [44.4, 40.0], [44.8, 39.7], [44.4, 39.4],
  [44.05, 39.37], [44.3, 38.85], [44.3, 38.35], [44.5, 37.75], [44.75, 37.15], [44.3, 36.97],
  [43.0, 37.35], [42.4, 37.1], [41.5, 37.08], [40.7, 37.1], [39.5, 36.7], [38.5, 36.88],
  [37.1, 36.65], [36.65, 36.8], [36.6, 36.3], [36.2, 35.9], [35.9, 35.95], [35.8, 36.3],
  [36.15, 36.6], [36.0, 36.9], [35.6, 36.58], [35.3, 36.57], [34.65, 36.78], [34.0, 36.28],
  [32.85, 36.03], [32.3, 36.15], [31.98, 36.53], [31.4, 36.78], [30.7, 36.87], [30.55, 36.6],
  [30.42, 36.22], [29.65, 36.18], [29.25, 36.3], [29.1, 36.65], [28.2, 36.7], [27.4, 36.68],
  [27.3, 37.0], [27.25, 37.37], [27.25, 37.85], [26.3, 38.25], [26.4, 38.65], [26.85, 39.0],
  [26.7, 39.3], [26.9, 39.55], [26.07, 39.47], [26.17, 39.95], [26.15, 40.1],
];

const SEA_OF_MARMARA: Point[] = [
  [27.2, 40.55], [27.5, 40.97], [28.2, 41.05], [28.95, 41.0], [29.35, 40.75], [28.9, 40.42],
  [27.9, 40.45],
];

const LAKE_VAN: Point[] = [[42.4, 38.5], [42.9, 38.85], [43.5, 38.95], [43.3, 38.4], [42.8, 38.35]];

const MAP = { col: 3, row: 4, width: 34, height: 11, west: 25.8, north: 42.3, lonSpan: 19.2, latSpan: 6.5 };

function contains(polygon: Point[], lon: number, lat: number): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [lonA, latA] = polygon[i];
    const [lonB, latB] = polygon[j];
    if (latA > lat !== latB > lat && lon < ((lonB - lonA) * (lat - latA)) / (latB - latA) + lonA) {
      inside = !inside;
    }
  }
  return inside;
}

const mapRows = dotsToMosaic(MAP.width * 2, MAP.height * 3, (x, y) => {
  const lon = MAP.west + ((x + 0.5) / (MAP.width * 2)) * MAP.lonSpan;
  const lat = MAP.north - ((y + 0.5) / (MAP.height * 3)) * MAP.latSpan;
  return (
    contains(OUTLINE, lon, lat) &&
    !contains(SEA_OF_MARMARA, lon, lat) &&
    !contains(LAKE_VAN, lon, lat)
  );
});

function drawMap(page: SubpageBuilder, cities: CityWeather[]): void {
  const labels = cities.map((city) => ({
    text: String(city.temperature),
    x: Math.round(((city.lon - MAP.west) / MAP.lonSpan) * MAP.width),
    y: Math.floor(((MAP.north - city.lat) / MAP.latSpan) * MAP.height),
  }));

  mapRows.forEach((mosaic, y) => {
    const segments: Segment[] = [];
    let from = 0;
    for (const label of labels.filter((item) => item.y === y).sort((a, b) => a.x - b.x)) {
      const start = Math.max(label.x, from + 1);
      const before = mosaic.slice(from, start - 1);
      if (before.trim()) {
        segments.push({ text: before, fg: "green", col: MAP.col + from, mosaic: true });
      }
      segments.push({ text: label.text, fg: "white", col: MAP.col + start });
      from = start + label.text.length + 1;
    }
    const rest = mosaic.slice(from);
    if (rest.trim()) segments.push({ text: rest, fg: "green", col: MAP.col + from, mosaic: true });
    if (segments.length > 0) page.line(MAP.row + y, segments);
  });
}

function degrees(value: number): string {
  return `${value}°`.padStart(4);
}

function cityTable(page: SubpageBuilder, cities: CityWeather[]): void {
  page.line(5, [
    { text: "ŞEHİR", fg: "cyan", col: 1 },
    { text: "ŞU AN", fg: "cyan", col: 15 },
    { text: "DURUM", fg: "cyan", col: 24 },
  ]);
  cities.forEach((city, index) => {
    page.line(7 + index, [
      { text: city.name, fg: index % 2 ? "cyan" : "white", col: 1 },
      { text: degrees(city.temperature), fg: "yellow", col: 15 },
      { text: city.condition, fg: index % 2 ? "cyan" : "white", col: 24 },
    ]);
  });
}

function credit(page: SubpageBuilder): SubpageBuilder {
  return page.text(23, "Kaynak: Open-Meteo", "green");
}

export function turkeyWeatherPage(cities: CityWeather[] | null): TeletextPage {
  const map = new SubpageBuilder().banner(1, "HAVA", "white", "blue");
  if (!cities) return definePage(180, "HAVA DURUMU", unavailable(map), FAST_TEXT);

  drawMap(map, cities);
  const half = Math.ceil(cities.length / 2);
  for (let index = 0; index < half; index++) {
    const segments: Segment[] = [];
    [cities[index], cities[index + half]].forEach((city, side) => {
      if (!city) return;
      segments.push(
        { text: city.name, fg: "white", col: 1 + side * 20 },
        { text: degrees(city.temperature), fg: "yellow", col: 13 + side * 20 },
      );
    });
    map.line(16 + index, segments);
  }

  const table = new SubpageBuilder().banner(1, "HAVA", "white", "blue");
  cityTable(table, cities);
  return definePage(180, "HAVA DURUMU", [credit(map), credit(table)], FAST_TEXT);
}

export function forecastPage(cities: CityWeather[] | null): TeletextPage {
  if (!cities) {
    const page = new SubpageBuilder().banner(1, "HAVA", "white", "blue");
    return definePage(181, "5 GÜNLÜK TAHMİN", unavailable(page), FAST_TEXT);
  }
  const groups = chunk(cities, 3);
  const subpages = groups.map((group, index) => {
    const page = new SubpageBuilder().banner(1, "5 GÜN", "white", "blue");
    pageCounter(page, index, groups.length);
    group.forEach((city, position) => {
      const top = 5 + position * 6;
      page.text(top, city.name, "yellow");
      city.days.slice(0, 5).forEach((day, offset) => {
        const date = new Date(`${day.date}T12:00:00Z`);
        page.line(top + 1 + offset, [
          { text: `${shortWeekday(date)} ${shortDate(date)}`, fg: "cyan", col: 1 },
          { text: day.condition, fg: "white", col: 13 },
          { text: degrees(day.min), fg: "cyan", col: 27 },
          { text: degrees(day.max), fg: "yellow", col: 33 },
        ]);
      });
    });
    return credit(page);
  });
  return definePage(181, "HAVA TAHMİNİ", subpages, FAST_TEXT);
}

export function worldWeatherPage(cities: CityWeather[] | null): TeletextPage {
  const page = new SubpageBuilder().banner(1, "DÜNYA", "white", "blue");
  if (cities) {
    cityTable(page, cities);
    credit(page);
  } else {
    unavailable(page);
  }
  return definePage(182, "DÜNYADA HAVA", page, FAST_TEXT);
}
