import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Slice S2: the calendar from the owner's Sheet. These tests read the test calendar written by
// scripts/test-calendar.mjs: the coming Wednesday is on (test theme and DJ), the next is off.

test("the hero names the next social, with its theme and DJ", async ({ page }) => {
  await page.goto("/");
  const next = page.getByTestId("next-night");
  await expect(next).toContainText(/^(Next social|Tonight): Wednesday, \w+ \d+/);
  await expect(next).toContainText("Test Theme Night");
  await expect(next).toContainText("DJ Test Spinner");
  // The confirmed facts stay in the hero too.
  await expect(page.locator(".hero-facts")).toContainText("$12, lesson included");
});

test("'Coming up' lists this month and next, with nights off in words", async ({ page }) => {
  await page.goto("/");
  const calendar = page.locator("#calendar");
  await expect(calendar.getByRole("heading", { level: 2, name: "Coming up" })).toBeVisible();
  const months = calendar.getByRole("heading", { level: 3 });
  await expect(months).toHaveCount(2);
  const items = calendar.getByRole("listitem");
  await expect(items.first()).toContainText("Test Theme Night");
  await expect(items.first()).toContainText("Doors at 7, test note");
  await expect(items.nth(1)).toContainText("No social");
  await expect(items.nth(1)).toContainText("Test closure");
  // Wednesdays without a row are regular nights.
  await expect(items.nth(2)).toContainText("Salsa & bachata night");
  for (const time of await calendar.locator("time").all()) {
    await expect(time).toHaveAttribute("datetime", /^\d{4}-\d{2}-\d{2}$/);
  }
});

test("the calendar meets the accessibility rules and fits at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  const results = await new AxeBuilder({ page })
    .include("#calendar")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations.map((v) => `${v.id} (${v.nodes.length})`)).toEqual([]);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
