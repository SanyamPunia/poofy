import { defineConfig, devices } from "@playwright/test";

const PORT = 5299;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: {
    command: `npx vite --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/e2e.html`,
    reuseExistingServer: false,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] }, testIgnore: /touch|perf/ },
    { name: "firefox", use: { ...devices["Desktop Firefox"] }, testIgnore: /touch|perf/ },
    { name: "webkit", use: { ...devices["Desktop Safari"] }, testIgnore: /touch|perf/ },
    { name: "android", use: { ...devices["Pixel 7"] }, testMatch: /touch/ },
    { name: "iphone", use: { ...devices["iPhone 15"] }, testMatch: /touch/ },
    { name: "perf", use: { ...devices["Desktop Chrome"] }, testMatch: /perf/ },
  ],
});
