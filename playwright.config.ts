import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  snapshotPathTemplate: "{testDir}/references/{projectName}/{arg}{ext}",
  timeout: 60000,
  workers: 2,
  use: { baseURL: "http://127.0.0.1:4173", acceptDownloads: true },
  webServer: {
    command: "npm run preview",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: false,
  },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        launchOptions: { executablePath: process.env.CHROMIUM_PATH },
      },
    },
    { name: "firefox", use: { browserName: "firefox" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
});
