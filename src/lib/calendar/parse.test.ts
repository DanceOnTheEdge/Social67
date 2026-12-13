import { describe, expect, it, vi } from "vitest";

import { parseCalendar, parseCsv, parseWednesday } from "./parse";

describe("reading the published CSV", () => {
  it("handles quotes, commas, doubled quotes, CRLF and a byte-order mark", () => {
    expect(parseCsv('﻿a,"b, c","say ""hi"""\r\n1,2,3\n')).toEqual([
      ["a", "b, c", 'say "hi"'],
      ["1", "2", "3"],
    ]);
  });

  it("keeps a line break inside a quoted cell", () => {
    expect(parseCsv('x,"two\nlines"')).toEqual([["x", "two\nlines"]]);
  });
});

describe("dates", () => {
  it("accepts YYYY-MM-DD and M/D/YYYY Wednesdays", () => {
    expect(parseWednesday("2026-12-16")).toBe("2026-12-16");
    expect(parseWednesday(" 12/16/2026 ")).toBe("2026-12-16");
    expect(parseWednesday("1/6/2027")).toBe("2027-01-06");
  });

  it("rejects other weekdays, impossible dates and other formats", () => {
    expect(parseWednesday("2026-12-17")).toBeNull(); // a Thursday
    expect(parseWednesday("2/30/2027")).toBeNull();
    expect(parseWednesday("Dec 16")).toBeNull();
    expect(parseWednesday("")).toBeNull();
  });
});

describe("the calendar Sheet", () => {
  it("reads nights by column name, in any column order", () => {
    const csv = [
      "Note,DJ,Theme,Status,Date",
      '"Doors at 7, lesson 7:30",Rafa,White party,on,2026-12-16',
      "Holiday break,,,OFF,12/23/2026",
    ].join("\n");
    expect(parseCalendar(csv)).toEqual([
      {
        date: "2026-12-16",
        off: false,
        theme: "White party",
        dj: "Rafa",
        note: "Doors at 7, lesson 7:30",
      },
      { date: "2026-12-23", off: true, theme: undefined, dj: undefined, note: "Holiday break" },
    ]);
  });

  it("treats a blank or unknown status as a regular night", () => {
    const nights = parseCalendar("Date,Status\n2026-12-16,\n2026-12-23,maybe");
    expect(nights.map((n) => n.off)).toEqual([false, false]);
  });

  it("skips blank rows and rows without a valid Wednesday, and counts them", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const nights = parseCalendar("Date,Status\n,,\n2026-12-17,on\nsoon,on\n2026-12-16,on");
    expect(nights.map((n) => n.date)).toEqual(["2026-12-16"]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("skipped 2 row(s)"));
    warn.mockRestore();
  });

  it("sorts by date and lets the lower row win when a date repeats", () => {
    const nights = parseCalendar("Date,Theme\n2026-12-23,B\n2026-12-16,Old\n2026-12-16,New");
    expect(nights.map((n) => [n.date, n.theme])).toEqual([
      ["2026-12-16", "New"],
      ["2026-12-23", "B"],
    ]);
  });

  it("shortens very long text", () => {
    const [night] = parseCalendar(`Date,Note\n2026-12-16,${"x".repeat(300)}`);
    expect(night.note).toHaveLength(140);
    expect(night.note?.endsWith("…")).toBe(true);
  });

  it("refuses a sheet without a Date column (wrong tab or file)", () => {
    expect(() => parseCalendar("Name,Email\nAna,ana@example.com")).toThrow(/no Date column/);
  });
});
