import { describe, expect, it, vi } from "vitest";

import { NEWSLETTER_CONSENT_VERSION } from "@/content/newsletter";
import type { ResendRequest, ResendResponse } from "@/lib/email/resend";

import { subscribeNewsletter } from "./subscribe";

const NEWSLETTER = "e0471a79-b264-46b8-88a5-ef0754b4f65a";
const S67_SEGMENT = "6f70a038-8371-4d07-b65d-09f22f225960";
const EVENTS = "2db11a0b-5ab7-453f-b488-ab0873c4df3b";
const S67_TOPIC = "2a1afc51-f5b4-411c-a41b-1461ec5b7b3a";
const live = { VERCEL_ENV: "production", RESEND_API_KEY: "re_test" };
const reply = (status: number): ResendResponse => ({ ok: status < 300, status, data: null });

type Call = { path: string; method: string; body?: unknown; idempotencyKey?: string };

/** A stand-in for Resend that answers each call in turn and records what was asked. */
function fakeResend(...statuses: number[]) {
  const calls: Call[] = [];
  const request: ResendRequest = async (path, init) => {
    calls.push({ path, ...init });
    return reply(statuses.shift() ?? 200);
  };
  return { calls, make: () => request };
}

const ana = { email: "ana@gmail.com", firstName: "Ana", topics: ["events" as const] };

describe("adding someone to the Dance On The Edge newsletter (decision 0010)", () => {
  it("never calls Resend outside the live site", async () => {
    const resend = fakeResend();
    for (const VERCEL_ENV of [undefined, "preview", "development"]) {
      expect(await subscribeNewsletter(ana, { ...live, VERCEL_ENV }, resend.make)).toBe("ok");
    }
    expect(resend.calls).toEqual([]);
  });

  it("creates the contact in the newsletter segment, opted in to the ticked topics only", async () => {
    const resend = fakeResend(200, 200);
    expect(await subscribeNewsletter(ana, live, resend.make)).toBe("ok");
    expect(resend.calls[0]).toEqual({
      path: "/contacts",
      method: "POST",
      body: {
        email: "ana@gmail.com",
        first_name: "Ana",
        segments: [{ id: NEWSLETTER }],
        topics: [{ id: EVENTS, subscription: "opt_in" }],
        properties: { dote_consent: NEWSLETTER_CONSENT_VERSION, dote_source: "danceontheedge.com" },
      },
    });
  });

  it("adds Social 67 subscribers to the calendar segment too, and leaves out a blank name", async () => {
    const resend = fakeResend(200, 200);
    const person = { email: "b@gmail.com", firstName: "", topics: ["social67" as const] };
    await subscribeNewsletter(person, live, resend.make);
    const body = resend.calls[0].body as Record<string, unknown>;
    expect(body.segments).toEqual([{ id: NEWSLETTER }, { id: S67_SEGMENT }]);
    expect(body.topics).toEqual([{ id: S67_TOPIC, subscription: "opt_in" }]);
    expect(body).not.toHaveProperty("first_name");
  });

  it("sends one welcome email, from Dance On The Edge, with a once-a-day key", async () => {
    const resend = fakeResend(200, 200);
    await subscribeNewsletter(ana, live, resend.make);
    const welcome = resend.calls[1];
    expect(welcome.path).toBe("/emails");
    expect(welcome.idempotencyKey).toMatch(
      /^dote-newsletter-welcome\/[0-9a-f]{32}\/\d{4}-\d{2}-\d{2}$/,
    );
    expect(welcome.idempotencyKey).not.toContain("ana");
    expect(welcome.body).toMatchObject({
      from: "Dance On The Edge <info@danceontheedge.com>",
      to: ["ana@gmail.com"],
      reply_to: "info@danceontheedge.com",
      subject: "You're on the Dance On The Edge list",
    });
    expect((welcome.body as { text: string }).text).toContain("- Free events & Latin Dance Market");
  });

  it("updates an existing contact: ticked topics opt in, both segments joined", async () => {
    const resend = fakeResend(409, 200, 200, 200, 200, 200);
    const person = {
      email: "c@gmail.com",
      firstName: "",
      topics: ["events" as const, "social67" as const],
    };
    expect(await subscribeNewsletter(person, live, resend.make)).toBe("ok");
    const contact = "/contacts/c%40gmail.com";
    expect(resend.calls.slice(1, 5)).toEqual([
      {
        path: contact,
        method: "PATCH",
        body: {
          properties: {
            dote_consent: NEWSLETTER_CONSENT_VERSION,
            dote_source: "danceontheedge.com",
          },
        },
      },
      { path: `${contact}/segments/${NEWSLETTER}`, method: "POST" },
      { path: `${contact}/segments/${S67_SEGMENT}`, method: "POST" },
      {
        path: `${contact}/topics`,
        method: "PATCH",
        body: {
          topics: [
            { id: EVENTS, subscription: "opt_in" },
            { id: S67_TOPIC, subscription: "opt_in" },
          ],
        },
      },
    ]);
    expect(resend.calls[5].path).toBe("/emails");
  });

  it("reports an error, and sends nothing, when Resend refuses the contact", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const resend = fakeResend(500);
    expect(await subscribeNewsletter(ana, live, resend.make)).toBe("error");
    expect(resend.calls).toHaveLength(1);
    expect(JSON.stringify(error.mock.calls)).not.toContain("ana");
    error.mockRestore();
  });

  it("still counts the sign-up when only the welcome email fails", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const resend = fakeResend(200, 500);
    expect(await subscribeNewsletter(ana, live, resend.make)).toBe("ok");
    error.mockRestore();
  });

  it("needs the API key on the live site", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await subscribeNewsletter(ana, { VERCEL_ENV: "production" })).toBe("error");
    error.mockRestore();
  });
});
