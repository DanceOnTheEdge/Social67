import type { SheetNight } from "./parse";

/**
 * Which Wednesdays to show, from the Sheet's rows and the current time (decision 0005).
 * Every Wednesday is a night unless the Sheet marks it off; a Wednesday with no row is a
 * regular night. Days are Pacific calendar days, "YYYY-MM-DD". Pure functions: pass `now`.
 */

export const TIME_ZONE = "America/Los_Angeles";
/** A night is over at 11:30 PM Pacific. */
const ENDS_AT_MINUTES = 23 * 60 + 30;
const DAY_MS = 86_400_000;
const WEEK_MS = 7 * DAY_MS;
/** How far ahead to look for the next night when the coming ones are off. */
const LOOKAHEAD_WEEKS = 16;

export interface Night extends SheetNight {
  /** True when the Sheet has a row for this Wednesday. */
  listed: boolean;
}

export interface CalendarMonth {
  /** "YYYY-MM" */
  key: string;
  /** "December 2026" */
  label: string;
  nights: Night[];
}

const pacificParts = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** The Pacific calendar day and minutes since midnight of an instant. */
export function pacificNow(now: Date): { day: string; minutes: number } {
  const parts = Object.fromEntries(pacificParts.formatToParts(now).map((p) => [p.type, p.value]));
  return {
    day: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

const toUtc = (day: string) => Date.parse(`${day}T00:00:00Z`);
const fromUtc = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** The first Wednesday that isn't over yet: today if it's a Wednesday before 11:30 PM. */
export function firstOpenWednesday(now: Date): string {
  const { day, minutes } = pacificNow(now);
  const ms = toUtc(day);
  const weekday = new Date(ms).getUTCDay();
  let ahead = (3 - weekday + 7) % 7;
  if (ahead === 0 && minutes >= ENDS_AT_MINUTES) ahead = 7;
  return fromUtc(ms + ahead * DAY_MS);
}

function night(date: string, rows: Map<string, SheetNight>): Night {
  const row = rows.get(date);
  return row ? { ...row, listed: true } : { date, off: false, listed: false };
}

/** Every Wednesday from the first open one to the end of next month, with the Sheet merged in. */
export function upcomingNights(rows: readonly SheetNight[], now: Date): Night[] {
  const byDate = new Map(rows.map((r) => [r.date, r]));
  const { day } = pacificNow(now);
  const [y, m] = day.split("-").map(Number);
  const lastDay = fromUtc(Date.UTC(y, m + 1, 0)); // day 0 of the month after next = end of next month
  const nights: Night[] = [];
  for (let ms = toUtc(firstOpenWednesday(now)); fromUtc(ms) <= lastDay; ms += WEEK_MS) {
    nights.push(night(fromUtc(ms), byDate));
  }
  return nights;
}

/** "YYYY-MM" of the month after the one it is now in Sacramento. */
export function nextMonthKey(now: Date): string {
  const [y, m] = pacificNow(now).day.split("-").map(Number);
  return fromUtc(Date.UTC(y, m, 1)).slice(0, 7); // month index m is next month (0-based)
}

/** Every Wednesday of a month ("YYYY-MM"), with the Sheet merged in (for the monthly email). */
export function nightsInMonth(rows: readonly SheetNight[], key: string): Night[] {
  const byDate = new Map(rows.map((r) => [r.date, r]));
  const [y, m] = key.split("-").map(Number);
  const first = Date.UTC(y, m - 1, 1);
  const firstWednesday = first + ((3 - new Date(first).getUTCDay() + 7) % 7) * DAY_MS;
  const nights: Night[] = [];
  for (let ms = firstWednesday; fromUtc(ms).startsWith(key); ms += WEEK_MS) {
    nights.push(night(fromUtc(ms), byDate));
  }
  return nights;
}

/** "January 2027" for "2027-01". */
export const monthName = (key: string) => monthLabel.format(toUtc(`${key}-01`));

/** The next night that's on, and the nights off before it (the coming Wednesday first). */
export function nextNight(
  rows: readonly SheetNight[],
  now: Date,
): { next: Night | undefined; off: Night[] } {
  const byDate = new Map(rows.map((r) => [r.date, r]));
  const off: Night[] = [];
  let ms = toUtc(firstOpenWednesday(now));
  for (let i = 0; i < LOOKAHEAD_WEEKS; i++, ms += WEEK_MS) {
    const n = night(fromUtc(ms), byDate);
    if (!n.off) return { next: n, off };
    off.push(n);
  }
  return { next: undefined, off };
}

const monthLabel = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
});

/** Nights grouped by calendar month, in order. */
export function byMonth(nights: readonly Night[]): CalendarMonth[] {
  const months: CalendarMonth[] = [];
  for (const n of nights) {
    const key = n.date.slice(0, 7);
    let month = months.at(-1);
    if (month?.key !== key) {
      month = { key, label: monthLabel.format(toUtc(n.date)), nights: [] };
      months.push(month);
    }
    month.nights.push(n);
  }
  return months;
}

const longDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  weekday: "long",
  month: "long",
  day: "numeric",
});
const shortDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  weekday: "short",
  month: "short",
  day: "numeric",
});

/** "Wednesday, December 16" */
export const formatLong = (day: string) => longDate.format(toUtc(day));
/** "Wed, Dec 16" */
export const formatShort = (day: string) => shortDate.format(toUtc(day));

/** "DJ Rafa" stays as is; "Rafa" becomes "DJ Rafa". */
export const djLabel = (dj: string) => (/^dj\b/i.test(dj) ? dj : `DJ ${dj}`);

const offsetFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  timeZoneName: "longOffset",
});

/** Pacific UTC offset on a day, "-08:00" in winter and "-07:00" in summer. */
export function pacificOffset(day: string): string {
  // Noon UTC is early morning in Sacramento, after any 2 AM daylight-saving change.
  const name = offsetFormat
    .formatToParts(new Date(`${day}T12:00:00Z`))
    .find((p) => p.type === "timeZoneName")?.value;
  const match = /GMT([+-]\d{2}:\d{2})/.exec(name ?? "");
  return match ? match[1] : "+00:00";
}
