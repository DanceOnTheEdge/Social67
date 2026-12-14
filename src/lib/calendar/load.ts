import { readFile } from "node:fs/promises";

import { parseCalendar, type SheetNight } from "./parse";

/** How often the site re-reads the Sheet, in seconds (also the page's revalidate). */
export const CALENDAR_REFRESH_SECONDS = 900;

const GOOGLE_SHEETS = "https://docs.google.com/spreadsheets/";

/**
 * The calendar Sheet's rows, or null when it can't be read: no link set, a link that isn't a
 * published Google Sheet, Google unreachable, or a Sheet without a Date column. Null means the
 * page says "every Wednesday" as before (decision 0005). The link is `CALENDAR_CSV_URL` in
 * Vercel; tests may point it at a local `file:` fixture (never on Vercel).
 */
export async function loadCalendar(
  url: string | undefined = process.env.CALENDAR_CSV_URL,
  {
    onVercel = Boolean(process.env.VERCEL),
    fresh = false,
  }: { onVercel?: boolean; fresh?: boolean } = {},
): Promise<SheetNight[] | null> {
  if (!url) return null;
  try {
    let csv: string;
    if (url.startsWith(GOOGLE_SHEETS)) {
      // The page re-reads the Sheet every 15 minutes; the monthly email reads it fresh.
      const res = await fetch(
        url,
        fresh ? { cache: "no-store" } : { next: { revalidate: CALENDAR_REFRESH_SECONDS } },
      );
      if (!res.ok) throw new Error(`Google answered ${res.status}`);
      csv = await res.text();
    } else if (url.startsWith("file:") && !onVercel) {
      csv = await readFile(new URL(url), "utf8");
    } else {
      throw new Error("CALENDAR_CSV_URL must be a published Google Sheets link");
    }
    return parseCalendar(csv);
  } catch (error) {
    console.error(`Calendar unavailable: ${(error as Error).message}`);
    return null;
  }
}
