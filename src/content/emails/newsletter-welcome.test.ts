import { describe, expect, it } from "vitest";

import { newsletterWelcome } from "./newsletter-welcome";

describe("the newsletter welcome email (decision 0010)", () => {
  it("greets by name and lists only the ticked topics", () => {
    const email = newsletterWelcome("Ana", ["classes", "social67"]);
    expect(email.text).toContain("Hi Ana,");
    expect(email.text).toContain("- Salsa & bachata classes\n- Social 67 nights");
    expect(email.text).not.toContain("Volunteer");
    expect(email.html).toContain("<li>Salsa &amp; bachata classes</li>");
  });

  it("says hi without a name", () => {
    expect(newsletterWelcome("", ["events"]).text).toMatch(/^Hi there,/);
  });

  it("escapes the name in the HTML", () => {
    expect(newsletterWelcome("Ana & Jo", ["events"]).html).toContain("Hi Ana &amp; Jo,");
  });
});
