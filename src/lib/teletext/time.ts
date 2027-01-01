const TIME_ZONE = "Europe/Istanbul";

const formatters = new Map<string, Intl.DateTimeFormat>();

function format(date: Date, options: Intl.DateTimeFormatOptions): string {
  const key = JSON.stringify(options);
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("tr-TR", { timeZone: TIME_ZONE, ...options });
    formatters.set(key, formatter);
  }
  return formatter.format(date);
}

/** "01 Oca" */
export function shortDate(date: Date): string {
  return format(date, { day: "2-digit", month: "short" });
}

/** "01/10" */
export function numericDate(date: Date): string {
  return format(date, { day: "2-digit", month: "2-digit" }).replace(".", "/");
}

/** "1 Ocak Cuma" */
export function longDate(date: Date): string {
  return format(date, { day: "numeric", month: "long", weekday: "long" });
}

/** "Cum" */
export function shortWeekday(date: Date): string {
  return format(date, { weekday: "short" });
}

/** "21:45" */
export function clockTime(date: Date): string {
  return format(date, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
}

/** "21:45:07" */
export function clockSeconds(date: Date): string {
  return format(date, { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
}

/** Previous, current and following month as YYYYMM in Turkish time. */
export function monthKeys(now: Date): [previous: string, current: string, next: string] {
  const [year, month] = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
  })
    .format(now)
    .split("-")
    .map(Number);
  const key = (y: number, m: number) => `${y}${String(m).padStart(2, "0")}`;
  return [
    month === 1 ? key(year - 1, 12) : key(year, month - 1),
    key(year, month),
    month === 12 ? key(year + 1, 1) : key(year, month + 1),
  ];
}
