import { spawnSync } from "node:child_process";

// Synthetic values exist only in this isolated build. They are not live IDs.
const fixtureEnv = {
  ...process.env,
  VERCEL_ENV: "production",
  NEXT_PUBLIC_GA_MEASUREMENT_ID: "G-STAGE1TEST",
  GOOGLE_SITE_VERIFICATION: "stage1-verification-test-only",
};
function run(args, env) {
  const result = spawnSync(process.execPath, args, { env, stdio: "inherit" });
  if (result.error) console.error(result.error.message);
  return result.status ?? 1;
}

let status = 1;
try {
  status = run(["node_modules/next/dist/bin/next", "build"], fixtureEnv);
  if (status === 0) {
    status = run(
      [
        "node_modules/@playwright/test/cli.js",
        "test",
        "--config=playwright.analytics.config.ts",
      ],
      fixtureEnv,
    );
  }
} finally {
  // Never leave a deployable artifact carrying the synthetic measurement ID.
  const restored = run(
    ["node_modules/next/dist/bin/next", "build"],
    process.env,
  );
  if (restored !== 0) status = restored;
}
process.exitCode = status;
