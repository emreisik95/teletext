const REVALIDATE_SECONDS = 1800;
const TIMEOUT_MS = 6000;

export interface City {
  name: string;
  lat: number;
  lon: number;
}

export interface DayForecast {
  /** Local date, YYYY-MM-DD. */
  date: string;
  condition: string;
  min: number;
  max: number;
}

export interface CityWeather extends City {
  temperature: number;
  condition: string;
  days: DayForecast[];
}

export const TURKISH_CITIES: City[] = [
  { name: "İstanbul", lat: 41.01, lon: 28.98 },
  { name: "Ankara", lat: 39.93, lon: 32.86 },
  { name: "İzmir", lat: 38.42, lon: 27.14 },
  { name: "Antalya", lat: 36.9, lon: 30.7 },
  { name: "Adana", lat: 37.0, lon: 35.32 },
  { name: "Samsun", lat: 41.29, lon: 36.33 },
  { name: "Trabzon", lat: 41.0, lon: 39.72 },
  { name: "Erzurum", lat: 39.9, lon: 41.27 },
  { name: "Diyarbakır", lat: 37.91, lon: 40.24 },
  { name: "Van", lat: 38.49, lon: 43.38 },
];

export const WORLD_CITIES: City[] = [
  { name: "Londra", lat: 51.51, lon: -0.13 },
  { name: "Paris", lat: 48.85, lon: 2.35 },
  { name: "Berlin", lat: 52.52, lon: 13.41 },
  { name: "Amsterdam", lat: 52.37, lon: 4.9 },
  { name: "Roma", lat: 41.89, lon: 12.51 },
  { name: "Atina", lat: 37.98, lon: 23.73 },
  { name: "Moskova", lat: 55.75, lon: 37.62 },
  { name: "Bakü", lat: 40.38, lon: 49.89 },
  { name: "Lefkoşa", lat: 35.17, lon: 33.37 },
  { name: "Kahire", lat: 30.06, lon: 31.25 },
  { name: "Dubai", lat: 25.07, lon: 55.17 },
  { name: "New York", lat: 40.71, lon: -74.01 },
  { name: "Tokyo", lat: 35.69, lon: 139.69 },
  { name: "Sidney", lat: -33.87, lon: 151.21 },
];

/** WMO weather codes in words short enough for a teletext column. */
export function describeWeather(code: number): string {
  if (code === 0) return "Açık";
  if (code <= 2) return "Az bulutlu";
  if (code === 3) return "Bulutlu";
  if (code <= 48) return "Sisli";
  if (code <= 57) return "Çisenti";
  if (code <= 65) return "Yağmurlu";
  if (code <= 67) return "Dondurucu y.";
  if (code <= 77) return "Kar yağışlı";
  if (code <= 82) return "Sağanak";
  if (code <= 86) return "Kar sağanağı";
  return "Fırtınalı";
}

interface ForecastResponse {
  current: { temperature_2m: number; weather_code: number };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
}

/** Weather of the given cities, or null when the service cannot be reached. */
export async function getWeather(cities: City[]): Promise<CityWeather[] | null> {
  const query = new URLSearchParams({
    latitude: cities.map((city) => city.lat).join(","),
    longitude: cities.map((city) => city.lon).join(","),
    current: "temperature_2m,weather_code",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: "auto",
    forecast_days: "5",
  });
  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const forecasts = (await response.json()) as ForecastResponse[];
    return cities.map((city, index) => {
      const { current, daily } = forecasts[index];
      return {
        ...city,
        temperature: Math.round(current.temperature_2m),
        condition: describeWeather(current.weather_code),
        days: daily.time.map((date, day) => ({
          date,
          condition: describeWeather(daily.weather_code[day]),
          min: Math.round(daily.temperature_2m_min[day]),
          max: Math.round(daily.temperature_2m_max[day]),
        })),
      };
    });
  } catch (error) {
    console.error("Open-Meteo:", error);
    return null;
  }
}
