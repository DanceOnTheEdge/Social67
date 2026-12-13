import { expect, test } from "@playwright/test";

// Until social67.com points at Vercel (Slice S1.3), every response says "don't index", so the
// *.vercel.app copies stay out of search results. Pages can't be framed by other sites.
test("every response says noindex and carries the security headers", async ({ request }) => {
  for (const path of ["/", "/no-such-page", "/Social67_white.png", "/robots.txt"]) {
    const headers = (await request.get(path)).headers();
    expect(headers["x-robots-tag"], path).toBe("noindex, nofollow");
    expect(headers["x-frame-options"], path).toBe("DENY");
    expect(headers["content-security-policy"], path).toContain("frame-ancestors 'none'");
    expect(headers["x-content-type-options"], path).toBe("nosniff");
    expect(headers["referrer-policy"], path).toBe("strict-origin-when-cross-origin");
  }
});

test("the Content-Security-Policy is enforced and blocks nothing the page uses", async ({
  page,
  request,
}) => {
  const policy = (await request.get("/")).headers()["content-security-policy"];
  expect(policy).toContain("default-src 'self'");
  expect(policy).toContain("media-src 'self' https://res.cloudinary.com");
  expect(policy).not.toContain("unsafe-eval");

  await page.addInitScript(() => {
    const found: string[] = [];
    (window as unknown as { cspViolations: string[] }).cspViolations = found;
    document.addEventListener(
      "securitypolicyviolation",
      (e) => found.push(`${e.effectiveDirective} ${e.blockedURI}`),
      true,
    );
  });
  await page.goto("/");
  await page.waitForLoadState("load");
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 500))),
  );
  expect(
    await page.evaluate(() => (window as unknown as { cspViolations: string[] }).cspViolations),
  ).toEqual([]);
});
