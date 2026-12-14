import { expect, test, type Page } from "@playwright/test";

// The page's facts are owner-confirmed (CLAUDE.md, decision 0001). If one of these tests
// fails after a content change, check the change was confirmed before updating the test.

test("the page shows the confirmed facts", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Social 67 | Salsa & bachata every Wednesday in Sacramento");
  await expect(page.getByRole("heading", { level: 1, name: "Social 67" })).toBeVisible();
  const facts = page.locator(".facts");
  await expect(facts).toContainText("Every Wednesday");
  await expect(facts).toContainText("7:30 PM");
  await expect(facts).toContainText("8:30–11:30 PM");
  await expect(facts).toContainText("$12, lesson included");
  await expect(facts).toContainText("The Press Club in Midtown");
  await expect(facts).toContainText("1119 21st St, Sacramento, CA 95811");
  await expect(page.getByText("Just give your name at the door.")).toBeVisible();
});

test("the page says who runs Social 67 and where the $12 goes", async ({ page }) => {
  // Google Ad Grants asks for this (decision 0008); the wording is the owner's.
  await page.goto("/#fees");
  const fees = page.getByRole("region", { name: "Where your $12 goes" });
  await expect(fees).toBeInViewport();
  await expect(fees).toContainText("a program of Dance On The Edge, a 501(c)(3) nonprofit");
  await expect(fees).toContainText("Your $12 covers the night");
  await expect(page.locator("footer")).toContainText(
    "A program of Dance On The Edge, a 501(c)(3) nonprofit · EIN 35-2862774",
  );
  await expect(
    page.locator("footer").getByRole("link", { name: "Dance On The Edge" }),
  ).toHaveAttribute(
    "href",
    "https://www.danceontheedge.com/?utm_source=social67&utm_medium=referral&utm_content=footer",
  );
});

test("the links go where they should", async ({ page }) => {
  await page.goto("/");
  const eventbrite = "https://www.eventbrite.com/o/social-67-110388883731";
  for (const link of await page.getByRole("link", { name: "RSVP on Eventbrite" }).all()) {
    await expect(link).toHaveAttribute("href", eventbrite);
  }
  await expect(page.getByRole("link", { name: "Get directions" })).toHaveAttribute(
    "href",
    /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=The\+Press\+Club/,
  );
  await expect(page.getByRole("link", { name: "Start with a Paso Unido course" })).toHaveAttribute(
    "href",
    "https://www.pasounido.com/classes?utm_source=social67&utm_medium=referral&utm_content=home",
  );
  const follow = {
    Instagram: "https://www.instagram.com/socialsix7",
    Facebook: "https://www.facebook.com/socialsix7",
    TikTok: "https://www.tiktok.com/@social67_",
    YouTube: "https://www.youtube.com/@social67",
    Eventbrite: eventbrite,
  };
  for (const [name, href] of Object.entries(follow)) {
    await expect(page.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
  await expect(page.getByRole("link", { name: "info@social67.com" })).toHaveAttribute(
    "href",
    "mailto:info@social67.com",
  );
  // The old domain is registered to nobody: never link to it.
  await expect(page.locator('a[href*="social67sac"]')).toHaveCount(0);
});

test("search and share basics are in place", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /^https:\/\/social67\.com\/?$/,
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /Every Wednesday|every Wednesday/,
  );
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#000000");
});

test("the skip link jumps past the hero", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Get directions" })).toBeFocused();
});

test("an unknown address shows the not-found page with a way home", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to Social 67" })).toHaveAttribute("href", "/");
});

/**
 * Playwright's Chromium can't decode the H.264 video, so real playback can't be tested. These
 * tests replace play() and pause() with stand-ins that fire the same events, and check that
 * the page asks for playback (or doesn't) at the right times.
 */
async function fakePlayback(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { playCalls: number };
    w.playCalls = 0;
    Object.defineProperty(HTMLMediaElement.prototype, "paused", {
      configurable: true,
      get() {
        return !(this as HTMLMediaElement & { _playing?: boolean })._playing;
      },
    });
    HTMLMediaElement.prototype.play = function () {
      w.playCalls += 1;
      (this as HTMLMediaElement & { _playing?: boolean })._playing = true;
      this.dispatchEvent(new Event("play"));
      return Promise.resolve();
    };
    HTMLMediaElement.prototype.pause = function () {
      (this as HTMLMediaElement & { _playing?: boolean })._playing = false;
      this.dispatchEvent(new Event("pause"));
    };
  });
}

const playCalls = (page: Page) =>
  page.evaluate(() => (window as unknown as { playCalls: number }).playCalls);

test("the hero video plays, and its button pauses and plays it from the keyboard", async ({
  page,
}) => {
  await fakePlayback(page);
  await page.goto("/");
  const pause = page.getByRole("button", { name: "Pause video" });
  await expect(pause).toBeVisible();
  expect(await playCalls(page)).toBe(1);
  await pause.focus();
  await page.keyboard.press("Enter");
  const play = page.getByRole("button", { name: "Play video" });
  await expect(play).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Pause video" })).toBeVisible();
});

test.describe("with reduced motion requested", () => {
  test.use({ reducedMotion: "reduce" });

  test("the hero video does not play on its own", async ({ page }) => {
    await fakePlayback(page);
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Play video" })).toBeVisible();
    await page.waitForTimeout(500);
    expect(await playCalls(page)).toBe(0);
  });

  test("the page does not scroll smoothly", async ({ page }) => {
    await page.goto("/");
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior),
    ).toBe("auto");
  });
});
