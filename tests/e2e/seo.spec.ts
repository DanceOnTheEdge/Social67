import { expect, test } from "@playwright/test";

// Slice S1.2: search basics. Before the DNS switch (S1.3) the site isn't indexable, so robots.txt
// lets crawlers in (to read the noindex header) and the sitemap lists nothing.

test("robots.txt lets crawlers read the noindex, and the sitemap is empty", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  const text = await robots.text();
  expect(text).toContain("Allow: /");
  expect(text).not.toContain("Sitemap:");
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).not.toContain("<url>");
});

test("the tab icons are linked and load", async ({ page, request }) => {
  await page.goto("/");
  for (const [selector, type] of [
    ['link[rel="icon"][type="image/png"]', "image/png"],
    ['link[rel="apple-touch-icon"]', "image/png"],
  ]) {
    const href = await page.locator(selector).first().getAttribute("href");
    expect(href, selector).toBeTruthy();
    const res = await request.get(href!);
    expect(res.status(), selector).toBe(200);
    expect(res.headers()["content-type"], selector).toBe(type);
  }
  const ico = await request.get("/favicon.ico");
  expect(ico.status()).toBe(200);
  expect(ico.headers()["content-type"]).toBe("image/x-icon");
});

test("shared links show the preview picture with a description", async ({ page, request }) => {
  await page.goto("/");
  const image = page.locator('meta[property="og:image"]');
  await expect(image).toHaveAttribute("content", /^https:\/\/social67\.com\/opengraph-image\.jpg/);
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", /dancing/);
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
    "content",
    "Social 67",
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image",
  );
  // The address points at social67.com; fetch the same path from this server.
  const { pathname, search } = new URL((await image.getAttribute("content"))!);
  const res = await request.get(pathname + search);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toBe("image/jpeg");
});

test("search engines can read the weekly event, with only confirmed facts", async ({ page }) => {
  await page.goto("/");
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(blocks).toHaveLength(1);
  const data = JSON.parse(blocks[0]);
  expect(data["@type"]).toBe("DanceEvent");
  expect(data.eventSchedule).toMatchObject({
    repeatFrequency: "P1W",
    byDay: "https://schema.org/Wednesday",
    startTime: "19:30",
    endTime: "23:30",
    scheduleTimezone: "America/Los_Angeles",
  });
  expect(data.location.name).toBe("The Press Club");
  expect(data.location.address).toMatchObject({
    streetAddress: "1119 21st St",
    addressLocality: "Sacramento",
    addressRegion: "CA",
    postalCode: "95811",
  });
  expect(data.offers).toMatchObject({ price: "12", priceCurrency: "USD" });
  expect(data.organizer.email).toBe("info@social67.com");
  // No invented dates: dated nights come with the monthly calendar (Slice S2).
  expect(data.startDate).toBeUndefined();
  expect(JSON.stringify(data)).not.toContain("social67sac");
});
