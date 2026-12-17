import { defineConfig, devices } from "@playwright/test";

// P10 increment (f), acceptance item 10: the FLAG-ON suite. It runs against the flag-on
// build in site/dist-flag-on/ (PUBLIC_FUTURE_SLOTS=on npx astro build --outDir
// dist-flag-on), which is for review only and never deployed. The default config
// (playwright.config.ts, site/e2e/) keeps testing the flag-off build; this one never
// touches site/dist/.
//
//   npx playwright test -c playwright.flag-on.config.ts
//
// A different port from the default suite (4321) so the two never share a server.
export default defineConfig({
  testDir: "./e2e-flag-on",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  // axe on the full directory (639 rows) takes longer than the 30 s default.
  timeout: 90_000,
  reporter: process.env.CI ? "line" : "list",
  use: {
    baseURL: "http://localhost:4330",
    trace: "off",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: "npm run preview -- --port 4330 --host --outDir dist-flag-on",
    url: "http://localhost:4330/rankings",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
