import { expect, test } from "@playwright/test";

test("the home page footer links to the Privacy Policy", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Privacy", exact: true }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByRole("heading", { level: 1, name: "Privacy Policy" })).toBeVisible();
  await expect(
    page.getByText("Last updated: December 14, 2026 · Version privacy-2026-12-14-v3"),
  ).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/privacy$/);
  await expect(page.getByRole("note")).toHaveCount(0);
});

test("the Privacy Policy has a skip link and a way home, by keyboard", async ({ page }) => {
  await page.goto("/privacy");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Tab");
  const home = page
    .getByRole("navigation", { name: "Site" })
    .getByRole("link", { name: "← Social 67" });
  await expect(home).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/$/);
});

test("each version keeps a permanent address; others are not found", async ({ page }) => {
  await page.goto("/privacy/privacy-2026-12-13");
  await expect(page.getByRole("heading", { level: 1, name: "Privacy Policy" })).toBeVisible();
  await expect(page.getByRole("note")).toContainText("This is an earlier version");
  await page.getByRole("link", { name: "Read the current version" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await page.goto("/privacy/privacy-2026-12-13");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/privacy\/privacy-2026-12-13$/,
  );
  const missing = await page.goto("/privacy/privacy-1999-01-01");
  expect(missing?.status()).toBe(404);
});
