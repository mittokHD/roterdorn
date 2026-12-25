import { test, expect } from "@playwright/test";
import { fillLogin, useOwnClientIp } from "./helpers";

test.describe("Login", () => {
  test.beforeEach(async ({ page }) => useOwnClientIp(page));

  test("login page renders", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Anmelden" })).toBeVisible();
    await expect(page.getByLabel(/E-Mail oder Benutzername/i)).toBeVisible();
    await expect(page.getByLabel(/Passwort/i)).toBeVisible();
  });

  test("wrong credentials show an error and the loading state", async ({ page }) => {
    await page.route("**/api/auth/login", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      await route.continue();
    });
    await fillLogin(page, `falsch-${Date.now()}@example.com`, "wrongpassword");

    await expect(page.getByRole("button", { name: /Wird angemeldet/i })).toBeVisible();
    await expect(page.locator(".text-red-400")).toBeVisible();
  });

  test("rate limit applies after 10 attempts per account", async ({ page }) => {
    const data = { identifier: `limit-${Date.now()}@example.com`, password: "wrongpassword" };
    let status = 0;
    for (let attempt = 0; attempt < 11; attempt++) {
      status = (await page.request.post("/api/auth/login", { data })).status();
    }
    expect(status).toBe(429);
  });

  test("registration page renders", async ({ page }) => {
    await page.goto("/registrieren");
    await expect(page.getByRole("heading", { name: "Registrieren" })).toBeVisible();
    await expect(page.getByLabel("Benutzername")).toBeVisible();
    await expect(page.getByLabel("E-Mail")).toBeVisible();
  });
});
