import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3277";
const projectId = "demo-tucs-projects";
const outage = process.env.TUCS_PROJECTS_OUTAGE === "1";

export default defineConfig({
  testDir: ".",
  testMatch: ["dashboard-browser.spec.ts", "projects-browser.spec.ts", "services-browser.spec.ts", "plans-browser.spec.ts", "tourism-browser.spec.ts", "service-media-browser.spec.ts", "appearance-browser.spec.ts"],
  grep: outage ? /sin Firestore/ : undefined,
  grepInvert: outage ? undefined : /sin Firestore/,
  outputDir: "../../.cache/projects-e2e-results",
  use: { baseURL, browserName: "chromium", trace: "off", actionTimeout: 15_000, navigationTimeout: 30_000 },
  workers: 1,
  timeout: 150_000,
  expect: { timeout: 12_000 },
  webServer: [{
    command: "node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3277",
    cwd: "../..",
    url: `${baseURL}/admin/login`,
    reuseExistingServer: false,
    timeout: 90_000,
    env: {
      NEXT_PUBLIC_TUCS_LOCAL_CMS: "qa",
      FIREBASE_PROJECT_ID: projectId,
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: projectId,
      NEXT_PUBLIC_FIREBASE_API_KEY: `AIza${"0".repeat(35)}`,
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: `${projectId}.firebaseapp.com`,
      NEXT_PUBLIC_FIREBASE_APP_ID: "1:1:web:qa",
      FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9177",
      FIRESTORE_EMULATOR_HOST: "127.0.0.1:8177",
      FIREBASE_CLIENT_EMAIL: "",
      FIREBASE_PRIVATE_KEY: "",
      RESEND_API_KEY: "",
      TUCS_QA_SERVICE_MEDIA: "1",
    },
  }, {
    command: "node qa/firebase/r2-fixture.mjs",
    cwd: "../..",
    url: "http://127.0.0.1:3281/ready",
    reuseExistingServer: false,
  }],
});
