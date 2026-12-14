import { readFileSync } from "node:fs";

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// The Dance On The Edge newsletter endpoint (decision 0010). Outside production it never
// calls Resend, so these sign-ups change nothing.

// Chrome stops a public https page from calling localhost (Private Network Access). That
// only happens in this test, where the "public" page is faked and the endpoint is local.
test.use({
  launchOptions: {
    args: [
      "--disable-features=BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessSendPreflights,PrivateNetworkAccessRespectPreflightResults,LocalNetworkAccessChecks",
    ],
  },
});

const ORIGIN = "https://www.danceontheedge.com";
const ok = { email: "ana@e2e.social67.test", firstName: "Ana", topics: ["events"], website: "" };

test.describe("the /api/newsletter endpoint", () => {
  test("answers danceontheedge.com's preflight, and only theirs", async ({ request }) => {
    const allowed = await request.fetch("/api/newsletter", {
      method: "OPTIONS",
      headers: { Origin: ORIGIN, "Access-Control-Request-Method": "POST" },
    });
    expect(allowed.status()).toBe(204);
    expect(allowed.headers()["access-control-allow-origin"]).toBe(ORIGIN);

    const other = await request.fetch("/api/newsletter", {
      method: "OPTIONS",
      headers: { Origin: "https://evil.example", "Access-Control-Request-Method": "POST" },
    });
    expect(other.status()).toBe(403);
    expect(other.headers()["access-control-allow-origin"]).toBeUndefined();
  });

  test("refuses sign-ups from other sites", async ({ request }) => {
    const response = await request.post("/api/newsletter", {
      headers: { Origin: "https://evil.example" },
      data: ok,
    });
    expect(response.status()).toBe(403);
  });

  test("signs up, checks the form, and quietly fools bots", async ({ request }) => {
    const post = (data: object) =>
      request.post("/api/newsletter", { headers: { Origin: ORIGIN }, data });

    const signedUp = await post(ok);
    expect(signedUp.status()).toBe(200);
    expect(await signedUp.json()).toEqual({ ok: true });

    const noTopics = await post({ ...ok, topics: [] });
    expect(noTopics.status()).toBe(400);
    expect((await noTopics.json()).message).toMatch(/pick at least one/);

    const badEmail = await post({ ...ok, email: "ana@" });
    expect(badEmail.status()).toBe(400);

    const bot = await post({ ...ok, website: "https://spam.example" });
    expect(await bot.json()).toEqual({ ok: true });
  });
});

test.describe("the Squarespace snippet", () => {
  test("signs up from www.danceontheedge.com and says thank you", async ({ page, baseURL }) => {
    const snippet = readFileSync("docs/newsletter/squarespace-snippet.html", "utf8")
      .replaceAll("https://social67.com/api/newsletter", `${baseURL}/api/newsletter`)
      // The test machine can't reach Google Fonts; the page falls back to Arial.
      .replace(/<link[^>]+fonts\.googleapis[^>]+>/, "");
    // Pretend to be the Squarespace page, so the browser applies real CORS rules.
    // Nothing reaches the real danceontheedge.com (its favicon included).
    await page.route(`${ORIGIN}/**`, (route) => route.abort());
    await page.route(`${ORIGIN}/newsletter-test`, (route) =>
      route.fulfill({
        contentType: "text/html",
        body: `<!DOCTYPE html><html lang="en"><head><title>Newsletter</title></head><body><main>${snippet}</main></body></html>`,
      }),
    );
    await page.goto(`${ORIGIN}/newsletter-test`);

    const scan = await new AxeBuilder({ page }).analyze();
    expect(scan.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""))).toEqual(
      [],
    );

    await page.getByLabel("Email").fill("ana@e2e.social67.test");
    await page.getByRole("button", { name: "Sign me up" }).click();
    await expect(page.getByRole("alert")).toHaveText(/pick at least one/);

    // "Select all" ticks all four, and unticking one makes it partly ticked.
    const all = page.getByLabel("Select all");
    await all.check();
    for (const name of ["Free events", "Salsa & bachata", "Social 67 nights", "Volunteer"]) {
      await expect(page.getByLabel(name)).toBeChecked();
    }
    await page.getByLabel("Volunteer").uncheck();
    await expect(all).not.toBeChecked();
    expect(await all.evaluate((box: HTMLInputElement) => box.indeterminate)).toBe(true);

    await page.getByLabel(/First name/).fill("Ana");
    const sent = page.waitForRequest(
      (r) => r.url().endsWith("/api/newsletter") && r.method() === "POST",
    );
    await page.getByRole("button", { name: "Sign me up" }).click();
    expect((await sent).postDataJSON()).toEqual({
      email: "ana@e2e.social67.test",
      firstName: "Ana",
      topics: ["events", "classes", "social67"],
      website: "",
    });
    await expect(page.getByText("Thank you, Ana! You're on the list.")).toBeFocused();
  });
});
