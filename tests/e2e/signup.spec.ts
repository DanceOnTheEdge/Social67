import { expect, test } from "@playwright/test";

// The calendar email sign-up (decision 0009). Tests run the site outside Vercel, so the bot
// check is skipped and nobody is added to the real list in Resend (fake mode). Addresses use
// the reserved .test domain, which the mail check allows outside production.

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { measured: string[] };
    w.measured = [];
    window.addEventListener("s67-measure", (event) => {
      w.measured.push((event as CustomEvent<string>).detail);
    });
  });
});

const section = (page: import("@playwright/test").Page) =>
  page.getByRole("region", { name: "Get the calendar by email" });

test("signing up works by keyboard and is measured without personal details", async ({ page }) => {
  await page.goto("/");
  const signup = section(page);
  await expect(
    signup.getByRole("link", { name: "How we handle your information" }),
  ).toHaveAttribute("href", "/privacy");
  await signup.getByLabel("First name").focus();
  await page.keyboard.type("Maria");
  await page.keyboard.press("Tab");
  await page.keyboard.type("maria@dancer.test");
  await page.keyboard.press("Enter");

  await expect(signup.getByRole("status")).toHaveText(
    "You're on the list, Maria! The calendar lands in your inbox near the end of each month.",
  );
  await expect(signup.getByRole("textbox")).toHaveCount(0);
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { measured: string[] }).measured))
    .toContain("calendar_signup");

  const sent = await page.evaluate(() =>
    JSON.stringify({
      google: Array.from(
        (window as unknown as { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? [],
        (args) => Array.from(args),
      ),
      meta: (window as unknown as { fbq?: { queue: unknown[] } }).fbq?.queue ?? [],
    }),
  );
  expect(sent).toContain("calendar_signup");
  expect(sent).toContain("CalendarSignup");
  expect(sent).not.toMatch(/maria/i);
});

test("a name that's really a link is turned away with a clear message", async ({ page }) => {
  await page.goto("/");
  const signup = section(page);
  await signup.getByLabel("First name").fill("https://spam.example");
  await signup.getByLabel("Email").fill("spam@spam.test");
  await signup.getByRole("button", { name: "Sign me up" }).click();
  await expect(signup.getByRole("status")).toHaveText(
    "Please check your first name and email address.",
  );
  await expect(signup.getByLabel("First name")).toBeVisible();
});

test("the browser asks for both fields before sending", async ({ page }) => {
  await page.goto("/");
  const signup = section(page);
  await signup.getByRole("button", { name: "Sign me up" }).click();
  const missing = await signup
    .getByLabel("First name")
    .evaluate((input: HTMLInputElement) => input.validity.valueMissing);
  expect(missing).toBe(true);
  await expect(signup.getByRole("status")).toHaveCount(0);
});
