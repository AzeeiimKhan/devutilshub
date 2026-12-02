import { defineConfig } from "@playwright/test";
import baseConfig from "./playwright.config";

export default defineConfig({
  ...baseConfig,
  testDir: "./tests/analytics",
  outputDir: "test-results/analytics",
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report/analytics" }],
    ["json", { outputFile: "test-results/analytics-results.json" }],
  ],
});
