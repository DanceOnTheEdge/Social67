import { describe, expect, it } from "vitest";

import { linkEvent, measurementAllowed, readCookie, safeLocation } from "./consent";

describe("measurement choice (decision 0006)", () => {
  it("is on by default, off when opted out, and always off with Global Privacy Control", () => {
    expect(measurementAllowed({ gpc: false, choice: undefined })).toBe(true);
    expect(measurementAllowed({ gpc: false, choice: "on" })).toBe(true);
    expect(measurementAllowed({ gpc: false, choice: "off" })).toBe(false);
    expect(measurementAllowed({ gpc: true, choice: "on" })).toBe(false);
  });

  it("reads one cookie", () => {
    expect(readCookie("a=1; s67_analytics=off; b=2", "s67_analytics")).toBe("off");
    expect(readCookie("a=1", "s67_analytics")).toBeUndefined();
  });
});

describe("what we report", () => {
  it("keeps only campaign tags in addresses", () => {
    expect(safeLocation("https://social67.com/?utm_source=ig&email=a%40b.c#night")).toBe(
      "https://social67.com/?utm_source=ig",
    );
  });

  it("names the three measured clicks, and nothing else", () => {
    expect(linkEvent("https://www.eventbrite.com/o/social-67-110388883731")).toBe("rsvp_click");
    expect(linkEvent("https://www.google.com/maps/search/?api=1&query=The+Press+Club")).toBe(
      "directions_click",
    );
    expect(
      linkEvent("https://www.pasounido.com/classes?utm_source=social67&utm_content=home"),
    ).toBe("paso_unido_click");
    expect(linkEvent("https://www.instagram.com/socialsix7")).toBeNull();
    expect(linkEvent("https://www.google.com/search?q=maps")).toBeNull();
    expect(linkEvent("https://pasounido.com.example.net/")).toBeNull();
    expect(linkEvent("mailto:info@social67.com")).toBeNull();
    expect(linkEvent("not a link")).toBeNull();
  });
});
