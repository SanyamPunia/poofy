import { defineConfig, devices } from "@playwright/test";

const PORT = 3301;

// Runs against the production build, so `pnpm build` must come first.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] }, testIgnore: /mobile/ },
    { name: "firefox", use: { ...devices["Desktop Firefox"] }, testIgnore: /mobile/ },
    { name: "webkit", use: { ...devices["Desktop Safari"] }, testIgnore: /mobile/ },
    { name: "iphone", use: { ...devices["iPhone 15"] }, testMatch: /mobile/ },
  ],
});
