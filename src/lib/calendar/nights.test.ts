import { describe, expect, it } from "vitest";

import {
  byMonth,
  djLabel,
  firstOpenWednesday,
  formatLong,
  formatShort,
  monthName,
  nextMonthKey,
  nightsInMonth,
  nextNight,
  pacificNow,
  pacificOffset,
  upcomingNights,
} from "./nights";
import type { SheetNight } from "./parse";

// December is Pacific Standard Time (UTC-8).
const pst = (local: string) => new Date(`${local}-08:00`);

describe("the current Pacific day", () => {
  it("uses Sacramento's date, not UTC's", () => {
    // 10 PM Wednesday in Sacramento is already Thursday in UTC.
    expect(pacificNow(pst("2026-12-16T22:00:00"))).toEqual({ day: "2026-12-16", minutes: 1320 });
  });
});

describe("the first Wednesday that isn't over", () => {
  it("is the coming Wednesday on other days", () => {
    expect(firstOpenWednesday(pst("2026-12-12T12:00:00"))).toBe("2026-12-16"); // Saturday
    expect(firstOpenWednesday(pst("2026-12-17T09:00:00"))).toBe("2026-12-23"); // Thursday
  });

  it("is tonight until 11:30 PM, then next week", () => {
    expect(firstOpenWednesday(pst("2026-12-16T09:00:00"))).toBe("2026-12-16");
    expect(firstOpenWednesday(pst("2026-12-16T23:29:00"))).toBe("2026-12-16");
    expect(firstOpenWednesday(pst("2026-12-16T23:30:00"))).toBe("2026-12-23");
  });
});

const rows: SheetNight[] = [
  { date: "2026-12-16", off: true, note: "Holiday break" },
  { date: "2026-12-23", off: true },
  { date: "2026-12-30", off: false, theme: "New Year's Eve eve", dj: "Rafa" },
];

describe("the nights shown", () => {
  it("runs from the coming Wednesday to the end of next month, Sheet merged in", () => {
    const nights = upcomingNights(rows, pst("2026-12-12T12:00:00"));
    expect(nights.map((n) => n.date)).toEqual([
      "2026-12-16",
      "2026-12-23",
      "2026-12-30",
      "2027-01-06",
      "2027-01-13",
      "2027-01-20",
      "2027-01-27",
    ]);
    expect(nights[0]).toMatchObject({ off: true, listed: true, note: "Holiday break" });
    // No row: a regular night.
    expect(nights[3]).toEqual({ date: "2027-01-06", off: false, listed: false });
  });

  it("groups them by month", () => {
    const months = byMonth(upcomingNights([], pst("2026-12-12T12:00:00")));
    expect(months.map((m) => [m.key, m.label, m.nights.length])).toEqual([
      ["2026-12", "December 2026", 3],
      ["2027-01", "January 2027", 4],
    ]);
  });

  it("handles the end of a month whose last Wednesday is over", () => {
    const nights = upcomingNights([], pst("2026-12-31T12:00:00"));
    expect(nights[0].date).toBe("2027-01-06");
    expect(nights.at(-1)?.date).toBe("2027-01-27"); // next month of December is January
  });
});

describe("the next social", () => {
  it("skips nights off and lists them", () => {
    const { next, off } = nextNight(rows, pst("2026-12-12T12:00:00"));
    expect(next).toMatchObject({ date: "2026-12-30", theme: "New Year's Eve eve" });
    expect(off.map((n) => n.date)).toEqual(["2026-12-16", "2026-12-23"]);
  });

  it("is the coming Wednesday when nothing is off", () => {
    expect(nextNight([], pst("2026-12-12T12:00:00"))).toEqual({
      next: { date: "2026-12-16", off: false, listed: false },
      off: [],
    });
  });

  it("gives up after 16 weeks of nights off", () => {
    const allOff = Array.from({ length: 20 }, (_, i) => ({
      date: new Date(Date.UTC(2026, 11, 16 + 7 * i)).toISOString().slice(0, 10),
      off: true,
    }));
    const { next, off } = nextNight(allOff, pst("2026-12-12T12:00:00"));
    expect(next).toBeUndefined();
    expect(off).toHaveLength(16);
  });
});

describe("formatting", () => {
  it("writes dates the way people say them", () => {
    expect(formatLong("2026-12-16")).toBe("Wednesday, December 16");
    expect(formatShort("2026-12-16")).toBe("Wed, Dec 16");
  });

  it("adds DJ only when the Sheet doesn't already say it", () => {
    expect(djLabel("Rafa")).toBe("DJ Rafa");
    expect(djLabel("DJ Rafa")).toBe("DJ Rafa");
    expect(djLabel("dj rafa")).toBe("dj rafa");
  });

  it("knows Sacramento's offset on both sides of daylight saving", () => {
    expect(pacificOffset("2027-03-10")).toBe("-08:00");
    expect(pacificOffset("2027-03-17")).toBe("-07:00"); // after March 14, 2027
    expect(pacificOffset("2027-11-03")).toBe("-07:00");
    expect(pacificOffset("2027-11-10")).toBe("-08:00"); // after November 7, 2027
  });
});

describe("next month's nights, for the monthly email", () => {
  it("is next month in Sacramento, across the new year", () => {
    expect(nextMonthKey(pst("2026-12-25T09:00:00"))).toBe("2027-01");
    expect(nextMonthKey(pst("2026-11-30T23:30:00"))).toBe("2026-12"); // already Dec 1 in UTC
    expect(monthName("2027-01")).toBe("January 2027");
  });

  it("lists every Wednesday of the month, four or five", () => {
    expect(nightsInMonth([], "2027-01").map((n) => n.date)).toEqual([
      "2027-01-06",
      "2027-01-13",
      "2027-01-20",
      "2027-01-27",
    ]);
    expect(nightsInMonth([], "2026-12")).toHaveLength(5);
  });

  it("merges the Sheet: themes, nights off, and regular nights for missing rows", () => {
    const rows: SheetNight[] = [
      { date: "2027-01-13", off: false, theme: "White party", dj: "Rafa" },
      { date: "2027-01-27", off: true, note: "Venue closed" },
      { date: "2027-02-03", off: false, theme: "Not this month" },
    ];
    expect(nightsInMonth(rows, "2027-01")).toEqual([
      { date: "2027-01-06", off: false, listed: false },
      { date: "2027-01-13", off: false, theme: "White party", dj: "Rafa", listed: true },
      { date: "2027-01-20", off: false, listed: false },
      { date: "2027-01-27", off: true, note: "Venue closed", listed: true },
    ]);
  });
});
