import { defineConfig } from "@playwright/test";
const live = process.env.PORTFOLIO_TEST_URL;
const baseURL = live ?? "http://127.0.0.1:5175/portfolio_website/";
export default defineConfig({
  testDir: "./tests/deployment",
  outputDir: "/private/tmp/portfolio-pages-test-results",
  workers: 1,
  reporter: "list",
  use: {
    baseURL,
    channel: "chrome",
    viewport: { width: 1440, height: 1000 },
    trace: "retain-on-failure",
  },
  webServer: live
    ? undefined
    : {
        command:
          "npm run preview -- --port 5175 --strictPort --base=/portfolio_website/",
        url: baseURL,
        reuseExistingServer: false,
      },
});
