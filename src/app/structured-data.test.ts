import { describe, expect, it } from "vitest";

import type { Night } from "@/lib/calendar/nights";

import { structuredData } from "./structured-data";

describe("structured data for search engines", () => {
  it("describes the weekly schedule when the calendar can't be read", () => {
    const [event] = structuredData(null);
    expect(event).toMatchObject({
      "@type": "DanceEvent",
      eventSchedule: { byDay: expect.any(String) },
    });
    expect(event).not.toHaveProperty("startDate");
  });

  it("lists only nights that are on and listed in the Sheet, with Pacific times", () => {
    const nights: Night[] = [
      { date: "2026-12-16", off: false, listed: true, theme: "White party", dj: "Rafa" },
      { date: "2026-12-23", off: true, listed: true },
      { date: "2026-12-30", off: false, listed: false },
      { date: "2027-03-17", off: false, listed: true },
    ];
    const events = structuredData(nights);
    expect(events).toHaveLength(2);
    expect(events[0]).toMatchObject({
      name: "Social 67: White party",
      startDate: "2026-12-16T19:30:00-08:00",
      endDate: "2026-12-16T23:30:00-08:00",
      performer: { "@type": "Person", name: "DJ Rafa" },
      location: { name: "The Press Club" },
      offers: { price: "12", priceCurrency: "USD" },
    });
    expect(events[1]).toMatchObject({
      name: "Social 67: salsa & bachata night",
      startDate: "2027-03-17T19:30:00-07:00",
    });
    expect(events[1]).not.toHaveProperty("performer");
  });

  it("names Dance On The Edge, the nonprofit behind Social 67, without an address", () => {
    const [event] = structuredData(null);
    expect(event).toMatchObject({
      organizer: {
        name: "Social 67",
        parentOrganization: {
          "@type": "NGO",
          name: "Dance On The Edge",
          nonprofitStatus: "https://schema.org/Nonprofit501c3",
          taxID: "35-2862774",
        },
      },
    });
    expect(event.organizer.parentOrganization).not.toHaveProperty("address");
  });

  it("falls back to the weekly schedule when no coming night is listed", () => {
    const [event] = structuredData([{ date: "2026-12-16", off: false, listed: false }]);
    expect(event).toHaveProperty("eventSchedule");
  });
});
