import { defineConfig, devices } from "@playwright/test";

const port = 3210;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 3,
  timeout: 40_000,
  use: {
    actionTimeout: 8_000,
    baseURL: `http://localhost:${port}`,
    // Uses the Chrome that's already installed, so there's no browser download.
    channel: "chrome",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"], channel: "chrome" } },
    { name: "small-phone", use: { ...devices["Pixel 7"], viewport: { width: 320, height: 568 }, channel: "chrome" } },
    { name: "desktop", use: { viewport: { width: 1280, height: 720 } } },
  ],
  // Needs a build first: npm run build
  webServer: {
    command: `npm run start -- -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: true,
  },
});
