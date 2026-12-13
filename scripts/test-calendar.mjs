// Writes the calendar the browser tests read (tests/fixtures/calendar.generated.csv): the next
// two Wednesdays from today in Sacramento. The first is on, with a test theme and DJ; the
// second is off. Test data only; the real calendar is the owner's Google Sheet.
import { mkdirSync, writeFileSync } from "node:fs";

const parts = Object.fromEntries(
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .formatToParts(new Date())
    .map((p) => [p.type, p.value]),
);
const today = Date.parse(`${parts.year}-${parts.month}-${parts.day}T00:00:00Z`);
let ahead = (3 - new Date(today).getUTCDay() + 7) % 7;
if (ahead === 0 && Number(parts.hour) * 60 + Number(parts.minute) >= 23 * 60 + 30) ahead = 7;
const day = (weeks) =>
  new Date(today + (ahead + 7 * weeks) * 86_400_000).toISOString().slice(0, 10);

mkdirSync("tests/fixtures", { recursive: true });
writeFileSync(
  "tests/fixtures/calendar.generated.csv",
  [
    "Date,Status,Theme,DJ,Note",
    `${day(0)},on,Test Theme Night,Test Spinner,"Doors at 7, test note"`,
    `${day(1)},off,,,Test closure`,
  ].join("\n") + "\n",
);
console.log(`Test calendar: ${day(0)} on, ${day(1)} off`);
