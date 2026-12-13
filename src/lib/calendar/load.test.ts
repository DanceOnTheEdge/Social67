import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { afterEach, describe, expect, it, vi } from "vitest";

import { loadCalendar } from "./load";

const SHEET =
  "https://docs.google.com/spreadsheets/d/e/2PACX-test/pub?gid=0&single=true&output=csv";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("loading the calendar", () => {
  it("returns null without a link (the page says 'every Wednesday')", async () => {
    expect(await loadCalendar(undefined)).toBeNull();
  });

  it("reads a published Google Sheet, refreshing every 15 minutes", async () => {
    const fetch = vi.fn(async () => new Response("Date,Status\n2026-12-16,off"));
    vi.stubGlobal("fetch", fetch);
    expect(await loadCalendar(SHEET)).toEqual([
      { date: "2026-12-16", off: true, theme: undefined, dj: undefined, note: undefined },
    ]);
    expect(fetch).toHaveBeenCalledWith(SHEET, { next: { revalidate: 900 } });
  });

  it("returns null when Google fails, or the link points at the wrong tab", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", async () => new Response("oops", { status: 500 }));
    expect(await loadCalendar(SHEET)).toBeNull();
    vi.stubGlobal("fetch", async () => new Response("Name\nAna"));
    expect(await loadCalendar(SHEET)).toBeNull();
    vi.stubGlobal("fetch", async () => {
      throw new TypeError("network down");
    });
    expect(await loadCalendar(SHEET)).toBeNull();
  });

  it("only fetches Google Sheets links", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    expect(await loadCalendar("https://example.com/calendar.csv")).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("published Google Sheets link"));
  });

  it("reads a local test file, but never on Vercel", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const dir = mkdtempSync(join(tmpdir(), "calendar-"));
    const file = join(dir, "calendar.csv");
    writeFileSync(file, "Date,Theme\n2026-12-16,Test");
    const url = pathToFileURL(file).href;
    expect(await loadCalendar(url, { onVercel: false })).toHaveLength(1);
    expect(await loadCalendar(url, { onVercel: true })).toBeNull();
  });
});
