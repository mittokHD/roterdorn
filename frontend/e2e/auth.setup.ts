import { test as setup, expect } from "@playwright/test";
import { ADMIN_SESSION_FILE, SESSION_FILE, TEST_USER, useOwnClientIp } from "./helpers";

setup("log in test account", async ({ page }) => {
  await useOwnClientIp(page);
  const response = await page.request.post("/api/auth/login", { data: TEST_USER });
  expect(response.ok(), "Testkonto fehlt? E2E_USER_EMAIL / E2E_USER_PASSWORD setzen.").toBe(true);
  await page.context().storageState({ path: SESSION_FILE });
});

setup("log in editorial account", async ({ page }) => {
  setup.skip(!process.env.E2E_FIXTURE, "Nur mit den Testdaten aus migration/fixtures.");
  await useOwnClientIp(page);
  const response = await page.request.post("/api/auth/login", {
    data: { identifier: process.env.E2E_ADMIN_EMAIL, password: process.env.E2E_USER_PASSWORD },
  });
  expect(response.ok(), "Redaktionskonto fehlt?").toBe(true);
  await page.context().storageState({ path: ADMIN_SESSION_FILE });
});
