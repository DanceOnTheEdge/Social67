import { describe, expect, it } from "vitest";

import { newsletterMessages } from "@/content/newsletter";

import { parseNewsletterRequest } from "./request";

describe("the newsletter sign-up request (decision 0010)", () => {
  it("tidies the email and name, and keeps only the ticked topics in a fixed order", () => {
    expect(
      parseNewsletterRequest({
        email: " Ana@Gmail.COM ",
        firstName: "  Ana   María ",
        topics: ["volunteer", "events"],
        website: "",
      }),
    ).toEqual({
      kind: "signup",
      signup: { email: "ana@gmail.com", firstName: "Ana María", topics: ["events", "volunteer"] },
    });
  });

  it("makes the first name optional", () => {
    const parsed = parseNewsletterRequest({ email: "ana@gmail.com", topics: ["classes"] });
    expect(parsed).toEqual({
      kind: "signup",
      signup: { email: "ana@gmail.com", firstName: "", topics: ["classes"] },
    });
  });

  it("treats a filled-in honeypot as a bot", () => {
    expect(
      parseNewsletterRequest({ email: "a@b.co", topics: ["events"], website: "spam.example" }),
    ).toEqual({ kind: "bot" });
  });

  it("needs a real-looking email", () => {
    for (const email of ["", "ana@gmail", "ana gmail.com", `${"a".repeat(250)}@gmail.com`, 42]) {
      expect(parseNewsletterRequest({ email, topics: ["events"] })).toEqual({
        kind: "invalid",
        message: newsletterMessages.invalid,
      });
    }
  });

  it("refuses names that are links, addresses or markup", () => {
    for (const firstName of ["https://spam.example", "a@b.c", "<b>Hi</b>", "M".repeat(51)]) {
      expect(
        parseNewsletterRequest({ email: "a@gmail.com", firstName, topics: ["events"] }),
      ).toEqual({ kind: "invalid", message: newsletterMessages.invalidName });
    }
  });

  it("needs at least one known topic, and nothing else", () => {
    for (const topics of [undefined, [], "events", ["events", "lottery"], [1]]) {
      expect(parseNewsletterRequest({ email: "a@gmail.com", topics })).toEqual({
        kind: "invalid",
        message: newsletterMessages.noTopics,
      });
    }
  });

  it("copes with a body that isn't an object", () => {
    expect(parseNewsletterRequest(null).kind).toBe("invalid");
    expect(parseNewsletterRequest("hello").kind).toBe("invalid");
  });
});
