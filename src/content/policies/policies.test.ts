import { createHash } from "node:crypto";

import { describe, expect, it } from "vitest";

import { policyText } from "@/lib/policies/markdown";

import { currentPolicy, policyBlocks, policyVersion, policyVersions } from ".";

const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");

describe("Privacy Policy (decision 0006)", () => {
  it("v1 describes the site as it is today: no trackers", () => {
    const text = policyText(policyBlocks(currentPolicy()));
    expect(text).toContain("no accounts, cookies, ads or analytics trackers");
    expect(text).toContain("We'll respond within 7 days");
    expect(text).toContain("info@social67.com");
    expect(text).not.toMatch(/Google Analytics|Meta Pixel|social67sac|#1|TODO|draft/i);
  });

  it("never changes a published version (add a new one instead)", () => {
    // If this fails, you edited published text: put it back and add a new version.
    expect(sha256(policyVersion("privacy-2026-12-13")!.body)).toBe(
      "d41672116583a20854f425de1ed8ea271d8afd5270bb54ef78e5c05dbdb57c2a",
    );
  });

  it("keeps each version at its own address", () => {
    expect(policyVersions()).toEqual(["privacy-2026-12-13"]);
    expect(currentPolicy().version).toBe("privacy-2026-12-13");
    expect(policyVersion("nope")).toBeUndefined();
  });
});
