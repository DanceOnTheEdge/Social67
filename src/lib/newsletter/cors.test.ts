import { describe, expect, it } from "vitest";

import { allowedOrigin } from "./cors";

const production = { VERCEL_ENV: "production" };

describe("who may call the newsletter endpoint (decision 0010)", () => {
  it("allows only https://www.danceontheedge.com on the live site", () => {
    expect(allowedOrigin("https://www.danceontheedge.com", production)).toBe(
      "https://www.danceontheedge.com",
    );
    for (const origin of [
      "https://danceontheedge.com",
      "http://www.danceontheedge.com",
      "https://www.danceontheedge.com.evil.example",
      "https://social67.com",
      "http://localhost:3000",
      "null",
      null,
    ]) {
      expect(allowedOrigin(origin, production)).toBeNull();
    }
  });

  it("also allows localhost on previews and local runs, for trying the snippet", () => {
    expect(allowedOrigin("http://localhost:8080", { VERCEL_ENV: "preview" })).toBe(
      "http://localhost:8080",
    );
    expect(allowedOrigin("http://127.0.0.1:5500", {})).toBe("http://127.0.0.1:5500");
    expect(allowedOrigin("https://evil.example", {})).toBeNull();
  });
});
