import { createHash } from "node:crypto";

import { describe, expect, it } from "vitest";

import { policyText } from "@/lib/policies/markdown";

import { currentPolicy, policyBlocks, policyVersion, policyVersions } from ".";

const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");

describe("Privacy Policy (decision 0006)", () => {
  it("v1 described the site before measurement: no trackers", () => {
    const text = policyText(policyBlocks(policyVersion("privacy-2026-12-13")!));
    expect(text).toContain("no accounts, cookies, ads or analytics trackers");
    expect(text).not.toMatch(/Google Analytics|Meta Pixel/);
  });

  it("v2 adds Google Analytics, the Meta Pixel, the opt-out and Global Privacy Control", () => {
    const text = policyText(policyBlocks(policyVersion("privacy-2026-12-14")!));
    expect(text).toContain("we use Google Analytics and the Meta Pixel");
    expect(text).toContain("We never send them your name or email address.");
    expect(text).toContain("Your privacy choices page");
    expect(text).toContain("Global Privacy Control");
    expect(text).toContain("We keep Google Analytics data for 14 months.");
    expect(text).toContain("We'll respond within 7 days");
    expect(text).not.toContain("analytics trackers");
    expect(text).not.toMatch(/social67sac|#1|TODO|draft/i);
  });

  it("v3 adds the calendar email sign-up, Resend and the bot check (decision 0009)", () => {
    const text = policyText(policyBlocks(currentPolicy()));
    expect(text).toContain("The calendar email");
    expect(text).toContain("we get your first name and email address");
    expect(text).toContain("Resend keeps the list and sends the email for us.");
    expect(text).toContain("Every email has a link to unsubscribe");
    expect(text).toContain("checks that sign-ups come from a person, not a bot");
    expect(text).toContain("We never send them your name or email address, even when you sign up.");
    expect(text).toContain("Global Privacy Control");
    expect(text).not.toMatch(/doesn't ask for your name or email|social67sac|#1|TODO|draft/i);
  });

  it("says calendar sign-ups share Dance On The Edge's contacts but get only the calendar (decision 0011)", () => {
    const text = policyText(policyBlocks(currentPolicy()));
    expect(text).toContain("Your address is kept with Dance On The Edge's other email contacts");
    expect(text).toContain("signing up for the calendar doesn't sign you up for anything else");
    expect(text).not.toContain("we don't add you to any other list");
    expect(text).toContain("we'll update this page and the date at the top");
  });

  it("never changes an archived version (only the current one is edited)", () => {
    // If this fails, you edited an archived version (v1 or v2): put it back.
    expect(sha256(policyVersion("privacy-2026-12-13")!.body)).toBe(
      "d41672116583a20854f425de1ed8ea271d8afd5270bb54ef78e5c05dbdb57c2a",
    );
    expect(sha256(policyVersion("privacy-2026-12-14")!.body)).toBe(
      "917b197b9ed618afd6ec01ffa18d92d3e42b56df009f3c178e70b381b6f5c957",
    );
  });

  it("keeps each version at its own address", () => {
    expect(policyVersions()).toEqual([
      "privacy-2026-12-13",
      "privacy-2026-12-14",
      "privacy-2026-12-14-v3",
    ]);
    expect(currentPolicy().version).toBe("privacy-2026-12-14-v3");
    expect(policyVersion("nope")).toBeUndefined();
  });
});
