import { afterEach, describe, expect, it, vi } from "vitest";

import { broadcastName } from "@/content/emails/calendar";
import type { SheetNight } from "@/lib/calendar/parse";

import { createCalendarDraft } from "./calendar-draft";
import type { ResendRequest } from "./resend";

const live = {
  VERCEL_ENV: "production",
  RESEND_API_KEY: "re_test",
  RESEND_TOPIC_ID: "topic-1",
};
// The 25th of December, 9 AM Pacific: January's draft.
const now = new Date("2026-12-25T09:00:00-08:00");
const sheet = async (): Promise<SheetNight[]> => [
  { date: "2027-01-13", off: false, theme: "White party" },
];

/** A stand-in for Resend: answers by method and path, and records every call. */
function fakeResend(existing: string[] = [], fail?: string) {
  const calls: { method: string; path: string; body?: Record<string, unknown> }[] = [];
  const request: ResendRequest = async (path, { method, body }) => {
    calls.push({ method, path, body: body as Record<string, unknown> });
    if (fail === `${method} ${path}`) return { ok: false, status: 500, data: null };
    const data = method === "GET" ? { data: existing.map((name) => ({ name })) } : { id: "new-id" };
    return { ok: true, status: 200, data };
  };
  return { calls, make: () => request };
}

afterEach(() => vi.restoreAllMocks());

describe("next month's draft (decision 0009, S4.2)", () => {
  it("never calls Resend outside the live site", async () => {
    vi.spyOn(console, "info").mockImplementation(() => {});
    const resend = fakeResend();
    expect(
      await createCalendarDraft(now, {
        env: { ...live, VERCEL_ENV: "preview" },
        makeClient: resend.make,
        load: sheet,
      }),
    ).toBe("skipped");
    expect(resend.calls).toEqual([]);
  });

  it("saves January as a draft (never sent) and tells the owner", async () => {
    vi.spyOn(console, "info").mockImplementation(() => {});
    const resend = fakeResend(["Social 67 calendar · 2026-12"]);
    expect(
      await createCalendarDraft(now, { env: live, makeClient: resend.make, load: sheet }),
    ).toBe("created");
    expect(resend.calls.map((c) => `${c.method} ${c.path}`)).toEqual([
      "GET /broadcasts",
      "POST /broadcasts",
      "POST /emails",
    ]);
    const draft = resend.calls[1].body!;
    expect(draft).toMatchObject({
      name: broadcastName("2027-01"),
      segment_id: "e0471a79-b264-46b8-88a5-ef0754b4f65a", // "Dance On The Edge contacts"
      topic_id: "topic-1",
      from: "Social 67 <info@social67.com>",
      reply_to: "info@social67.com",
      subject: "Your January at Social 67",
    });
    expect(draft).not.toHaveProperty("send");
    expect(draft).not.toHaveProperty("scheduled_at");
    expect(resend.calls[2].body).toMatchObject({
      to: ["info@social67.com"],
      subject: "Your January 2027 calendar email is ready to check",
    });
  });

  it("makes at most one draft a month", async () => {
    vi.spyOn(console, "info").mockImplementation(() => {});
    const resend = fakeResend([broadcastName("2027-01")]);
    expect(
      await createCalendarDraft(now, { env: live, makeClient: resend.make, load: sheet }),
    ).toBe("exists");
    expect(resend.calls.map((c) => `${c.method} ${c.path}`)).toEqual(["GET /broadcasts"]);
  });

  it("makes no draft when the Sheet can't be read, and says so", async () => {
    const resend = fakeResend();
    const noSheet = async () => null;
    expect(
      await createCalendarDraft(now, { env: live, makeClient: resend.make, load: noSheet }),
    ).toBe("no-sheet");
    expect(resend.calls.map((c) => `${c.method} ${c.path}`)).toEqual(["POST /emails"]);
    expect(resend.calls[0].body?.subject).toBe(
      "No January 2027 calendar email yet: the Sheet couldn't be read",
    );
  });

  it("reports failures, and a missing setting, as errors", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const failing = fakeResend([], "POST /broadcasts");
    expect(
      await createCalendarDraft(now, { env: live, makeClient: failing.make, load: sheet }),
    ).toBe("error");
    expect(failing.calls.map((c) => c.path)).not.toContain("/emails");
    expect(
      await createCalendarDraft(now, {
        env: { ...live, RESEND_TOPIC_ID: undefined },
        makeClient: fakeResend().make,
        load: sheet,
      }),
    ).toBe("error");
    expect(log).toHaveBeenCalled();
  });
});
