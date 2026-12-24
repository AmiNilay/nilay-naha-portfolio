import { defineConfig } from "@playwright/test";

/**
 * Browser tests (`npm run test:e2e`). They build the site and run it against a
 * throwaway in-memory database; see tests/e2e/server.js.
 */
export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.spec.ts",
  workers: 1, // one shared database
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    baseURL: "http://localhost:3124",
    // Locally use the installed Edge; CI installs Playwright's own Chromium.
    channel: process.env.CI ? undefined : "msedge",
    serviceWorkers: "block",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "node tests/e2e/server.js",
    url: "http://localhost:3124/admin/login",
    timeout: 600_000,
    reuseExistingServer: false,
  },
});
