import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { defineConfig, devices } from "@playwright/test";

// Not 3100: Paso Unido's tests use that port, and a running Paso Unido server would be reused.
const PORT = 3167;

// The calendar the tests read: written by scripts/test-calendar.mjs, dates relative to today.
const CALENDAR_CSV_URL = pathToFileURL(resolve("tests/fixtures/calendar.generated.csv")).href;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    // Google Analytics and the Meta Pixel run with test IDs, and their servers are made
    // unreachable here, so nothing ever leaves the machine.
    launchOptions: {
      args: [
        "--host-resolver-rules=MAP www.googletagmanager.com 127.0.0.1, MAP connect.facebook.net 127.0.0.1, MAP www.google-analytics.com 127.0.0.1, MAP region1.google-analytics.com 127.0.0.1, MAP www.facebook.com 127.0.0.1, MAP www.google.com 127.0.0.1",
      ],
    },
  },
  projects: [
    {
      name: "mobile-360",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 360, height: 740 },
        isMobile: true,
        hasTouch: true,
      },
    },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    // CI builds in an earlier step; locally, build first so tests run the production site.
    command: process.env.CI
      ? `npm run start -- -p ${PORT}`
      : `node scripts/test-calendar.mjs && npm run build && npm run start -- -p ${PORT}`,
    env: {
      CALENDAR_CSV_URL,
      NEXT_PUBLIC_GA_MEASUREMENT_ID: "G-E2ETEST01",
      NEXT_PUBLIC_META_PIXEL_ID: "100000000000001",
    },
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
