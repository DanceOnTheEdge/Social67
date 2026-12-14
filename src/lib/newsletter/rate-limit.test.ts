import { describe, expect, it } from "vitest";

import { RateLimiter } from "./rate-limit";

describe("the newsletter rate limit", () => {
  it("allows a few tries per visitor, then waits for the window to pass", () => {
    let now = 0;
    const limiter = new RateLimiter(3, 1000, () => now);
    expect([1, 2, 3, 4].map(() => limiter.allow("a"))).toEqual([true, true, true, false]);
    expect(limiter.allow("b")).toBe(true); // other visitors are unaffected
    now = 999;
    expect(limiter.allow("a")).toBe(false);
    now = 1000;
    expect(limiter.allow("a")).toBe(true);
  });
});
