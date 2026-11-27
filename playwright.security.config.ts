import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tarasibale-test",
  testMatch: "browser-security.spec.ts",
  reporter: "list",
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
  ],
});
