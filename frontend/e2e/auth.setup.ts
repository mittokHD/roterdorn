import { test as setup, expect } from "@playwright/test";
import { SESSION_FILE, TEST_USER, useOwnClientIp } from "./helpers";

setup("Testkonto anmelden", async ({ page }) => {
  await useOwnClientIp(page);
  const response = await page.request.post("/api/auth/login", { data: TEST_USER });
  expect(response.ok(), "Testkonto fehlt? E2E_USER_EMAIL / E2E_USER_PASSWORD setzen.").toBe(true);
  await page.context().storageState({ path: SESSION_FILE });
});
