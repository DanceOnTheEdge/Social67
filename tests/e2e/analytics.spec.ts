import { expect, test, type Page } from "@playwright/test";

// Google Analytics and the Meta Pixel run here with test IDs, and their servers are
// unreachable (playwright.config.ts), so nothing leaves the machine. Each event is also
// announced on the page; these tests record the announcements and read what is queued for
// Google (window.dataLayer) and Meta (fbq.queue). Decision 0006.

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { measured: string[] };
    w.measured = [];
    window.addEventListener("s67-measure", (event) => {
      w.measured.push((event as CustomEvent<string>).detail);
    });
    // Keep the test on our page: links to other sites are measured, then not followed.
    window.addEventListener("click", (event) => {
      const link = (event.target as Element).closest("a[href^='http']");
      if (link) event.preventDefault();
    });
  });
});

const measured = (page: Page) =>
  page.evaluate(() => (window as unknown as { measured: string[] }).measured);

const google = (page: Page): Promise<unknown[][]> =>
  page.evaluate(() =>
    ((window as unknown as { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? []).map(
      (args) => JSON.parse(JSON.stringify(Array.from(args))) as unknown[],
    ),
  );

const meta = (page: Page): Promise<unknown[][] | null> =>
  page.evaluate(() => {
    const fbq = (window as unknown as { fbq?: { queue: unknown[][] } }).fbq;
    return fbq ? (JSON.parse(JSON.stringify(fbq.queue)) as unknown[][]) : null;
  });

const trackerScripts = (page: Page) =>
  page.locator('script[src*="googletagmanager.com"], script[src*="connect.facebook.net"]');

const settle = (page: Page) =>
  page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 300))));

test("a visit and the three key clicks are measured, without personal details", async ({
  page,
}) => {
  await page.goto("/?utm_source=instagram&email=someone%40example.com");
  await expect.poll(() => measured(page)).toEqual(["page_view"]);
  await expect(trackerScripts(page)).toHaveCount(2);

  await page.getByRole("link", { name: /RSVP/ }).first().click();
  await page.getByRole("link", { name: "Get directions" }).click();
  await page.getByRole("link", { name: "Start with a Paso Unido course" }).click();
  await page.getByRole("link", { name: "Instagram" }).click();
  await settle(page);
  expect(await measured(page)).toEqual([
    "page_view",
    "rsvp_click",
    "directions_click",
    "paso_unido_click",
  ]);

  const queued = await google(page);
  const config = queued.find((c) => c[0] === "config");
  expect(config?.[1]).toBe("G-E2ETEST01");
  expect(config?.[2]).toMatchObject({
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  expect(queued.filter((c) => c[0] === "event").map((c) => c[1])).toEqual([
    "page_view",
    "rsvp_click",
    "directions_click",
    "paso_unido_click",
  ]);
  const text = JSON.stringify(queued);
  expect(text).toContain("utm_source=instagram");
  expect(text).not.toContain("example.com");

  const metaQueue = (await meta(page)) ?? [];
  expect(metaQueue).toContainEqual(["init", "100000000000001"]);
  expect(metaQueue.filter((c) => c[0] === "track" || c[0] === "trackCustom")).toEqual([
    ["track", "PageView"],
    ["trackCustom", "RSVPClick"],
    ["trackCustom", "DirectionsClick"],
    ["trackCustom", "PasoUnidoClick"],
  ]);
});

test("a visitor can turn measurement off, and back on", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Your privacy choices" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Your privacy choices" })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Measurement is on.");

  await page.getByRole("button", { name: "Turn measurement off" }).click();
  await expect(page.getByRole("status")).toContainText("Measurement is off.");
  expect((await page.context().cookies()).find((c) => c.name === "s67_analytics")?.value).toBe(
    "off",
  );

  await page.goto("/");
  await page.getByRole("link", { name: "Get directions" }).click();
  await settle(page);
  expect(await measured(page)).toEqual([]);
  await expect(trackerScripts(page)).toHaveCount(0);

  await page.goto("/privacy-choices");
  await page.getByRole("button", { name: "Turn measurement on" }).click();
  await expect(page.getByRole("status")).toHaveText("Measurement is on.");
  await page.goto("/");
  await expect.poll(() => measured(page)).toEqual(["page_view"]);
});

test.describe("with Global Privacy Control", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, "globalPrivacyControl", { get: () => true });
    });
  });

  test("nothing is measured, and the choices page says why", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Get directions" }).click();
    await settle(page);
    expect(await measured(page)).toEqual([]);
    await expect(trackerScripts(page)).toHaveCount(0);

    await page.goto("/privacy-choices");
    await expect(page.getByRole("status")).toContainText("Global Privacy Control");
    await expect(page.getByRole("button")).toHaveCount(0);
  });
});
