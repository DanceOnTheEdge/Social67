import { afterEach, describe, expect, it, vi } from "vitest";

import { CONSENT_VERSION } from "@/content/signup";
import type { ResendRequest, ResendResponse } from "@/lib/email/resend";

import { subscribe } from "./subscribe";

// The shared "Dance On The Edge contacts" segment (decision 0011).
const SEGMENT = "e0471a79-b264-46b8-88a5-ef0754b4f65a";
const person = { firstName: "Maria", email: "maria@gmail.com" };
const live = {
  VERCEL_ENV: "production",
  RESEND_API_KEY: "re_test",
  RESEND_TOPIC_ID: "topic-1",
};
const reply = (status: number): ResendResponse => ({ ok: status < 300, status, data: null });

/** A stand-in for Resend that answers each call in turn and records what was asked. */
function fakeResend(...statuses: number[]) {
  const calls: { path: string; method: string; body: unknown }[] = [];
  const request: ResendRequest = async (path, { method, body }) => {
    calls.push({ path, method, body });
    return reply(statuses.shift() ?? 500);
  };
  return { calls, make: () => request };
}

afterEach(() => vi.restoreAllMocks());

describe("adding someone to the calendar email (decision 0009)", () => {
  it("never calls Resend outside the live site", async () => {
    const resend = fakeResend(200);
    for (const VERCEL_ENV of [undefined, "preview", "development"]) {
      expect(await subscribe(person, { ...live, VERCEL_ENV }, resend.make)).toBe("ok");
    }
    expect(resend.calls).toEqual([]);
  });

  it("creates the contact in the segment, opted in to the topic, with the consent version", async () => {
    const resend = fakeResend(200);
    expect(await subscribe(person, live, resend.make)).toBe("ok");
    expect(resend.calls).toEqual([
      {
        path: "/contacts",
        method: "POST",
        body: {
          email: "maria@gmail.com",
          first_name: "Maria",
          segments: [{ id: SEGMENT }],
          topics: [{ id: "topic-1", subscription: "opt_in" }],
          properties: { s67_consent: CONSENT_VERSION, s67_source: "social67.com" },
        },
      },
    ]);
  });

  it("adds an existing contact to the segment and opts them in again", async () => {
    const resend = fakeResend(409, 200, 200, 200);
    expect(await subscribe(person, live, resend.make)).toBe("ok");
    expect(resend.calls.map((c) => `${c.method} ${c.path}`)).toEqual([
      "POST /contacts",
      "PATCH /contacts/maria%40gmail.com",
      `POST /contacts/maria%40gmail.com/segments/${SEGMENT}`,
      "PATCH /contacts/maria%40gmail.com/topics",
    ]);
    expect(resend.calls[3].body).toEqual({ topics: [{ id: "topic-1", subscription: "opt_in" }] });
  });

  it("reports a failure without logging the person's details", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await subscribe(person, live, fakeResend(500).make)).toBe("error");
    expect(await subscribe(person, live, fakeResend(409, 200, 200, 500).make)).toBe("error");
    const failing: ResendRequest = async () => {
      throw new DOMException("timed out", "TimeoutError");
    };
    expect(await subscribe(person, live, () => failing)).toBe("error");
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/maria/i);
  });

  it("fails loudly when the live site is missing its Resend settings", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const resend = fakeResend(200);
    expect(await subscribe(person, { VERCEL_ENV: "production" }, resend.make)).toBe("error");
    expect(await subscribe(person, { ...live, RESEND_TOPIC_ID: undefined }, resend.make)).toBe(
      "error",
    );
    expect(resend.calls).toEqual([]);
    expect(log).toHaveBeenCalled();
  });
});
