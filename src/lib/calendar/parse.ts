/**
 * Reads the owner's calendar Sheet, published to the web as CSV (decision 0005). Columns are
 * found by their header (Date, Status, Theme, DJ, Note), so the owner can reorder them. One
 * row per Wednesday; a row whose Status is "off" is a night with no social. Anything the
 * site can't understand is skipped, never guessed.
 */

export interface SheetNight {
  /** Pacific calendar day, "YYYY-MM-DD" (always a Wednesday). */
  date: string;
  off: boolean;
  theme?: string;
  dj?: string;
  note?: string;
}

/** Longest text shown from one cell, so a long paste can't break the layout. */
const MAX_TEXT = 140;

/** Splits CSV text into rows of cells: quoted cells, "" for a quote, commas and newlines. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const input = text.replace(/^﻿/, "");
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quoted) {
      if (ch === '"' && input[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && input[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

/** "YYYY-MM-DD" or "M/D/YYYY" → "YYYY-MM-DD", or null if it isn't a real Wednesday. */
export function parseWednesday(value: string): string | null {
  const text = value.trim();
  let y: number, m: number, d: number;
  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
  if (match) {
    [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  } else if ((match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text))) {
    [m, d, y] = [Number(match[1]), Number(match[2]), Number(match[3])];
  } else {
    return null;
  }
  const date = new Date(Date.UTC(y, m - 1, d));
  const real =
    date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
  if (!real || date.getUTCDay() !== 3) return null;
  return date.toISOString().slice(0, 10);
}

function cleanText(value: string | undefined): string | undefined {
  const text = (value ?? "").replace(/\s+/g, " ").trim();
  if (!text) return undefined;
  return text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT - 1).trimEnd()}…` : text;
}

/**
 * The Sheet's rows as nights, earliest first. Throws if there is no Date column (the
 * published link points at the wrong tab or file), so the site falls back to "every
 * Wednesday". If a date appears twice, the lower row wins.
 */
export function parseCalendar(csv: string): SheetNight[] {
  const [header, ...rows] = parseCsv(csv);
  const columns = (header ?? []).map((h) => h.trim().toLowerCase());
  const at = (name: string) => columns.indexOf(name);
  const col = { date: at("date"), status: at("status"), theme: at("theme"), dj: at("dj") };
  const noteCol = at("note") >= 0 ? at("note") : at("notes");
  if (col.date < 0) throw new Error("The calendar has no Date column");

  const nights = new Map<string, SheetNight>();
  let skipped = 0;
  for (const cells of rows) {
    if (cells.every((c) => c.trim() === "")) continue;
    const date = parseWednesday(cells[col.date] ?? "");
    if (!date) {
      skipped++;
      continue;
    }
    const status = (col.status >= 0 ? (cells[col.status] ?? "") : "").trim().toLowerCase();
    nights.set(date, {
      date,
      off: status === "off",
      theme: col.theme >= 0 ? cleanText(cells[col.theme]) : undefined,
      dj: col.dj >= 0 ? cleanText(cells[col.dj]) : undefined,
      note: noteCol >= 0 ? cleanText(cells[noteCol]) : undefined,
    });
  }
  // Counts only: the Sheet holds no personal data, but logs stay minimal anyway.
  if (skipped > 0) console.warn(`Calendar: skipped ${skipped} row(s) without a valid Wednesday`);
  return [...nights.values()].toSorted((a, b) => a.date.localeCompare(b.date));
}
