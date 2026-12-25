import { test, expect } from "@playwright/test";
import { fillLogin, useOwnClientIp } from "./helpers";

test.describe("Anmeldung", () => {
  test.beforeEach(async ({ page }) => useOwnClientIp(page));

  test("Anmeldeseite wird dargestellt", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Anmelden" })).toBeVisible();
    await expect(page.getByLabel(/E-Mail oder Benutzername/i)).toBeVisible();
    await expect(page.getByLabel(/Passwort/i)).toBeVisible();
  });

  test("falsche Zugangsdaten zeigen einen Fehler und den Ladezustand", async ({ page }) => {
    await page.route("**/api/auth/login", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      await route.continue();
    });
    await fillLogin(page, `falsch-${Date.now()}@example.com`, "wrongpassword");

    await expect(page.getByRole("button", { name: /Wird angemeldet/i })).toBeVisible();
    await expect(page.locator(".text-red-400")).toBeVisible();
  });

  test("Rate Limit greift nach 10 Versuchen je Konto", async ({ page }) => {
    const data = { identifier: `limit-${Date.now()}@example.com`, password: "wrongpassword" };
    let status = 0;
    for (let attempt = 0; attempt < 11; attempt++) {
      status = (await page.request.post("/api/auth/login", { data })).status();
    }
    expect(status).toBe(429);
  });

  test("Registrierungsseite wird dargestellt", async ({ page }) => {
    await page.goto("/registrieren");
    await expect(page.getByRole("heading", { name: "Registrieren" })).toBeVisible();
    await expect(page.getByLabel("Benutzername")).toBeVisible();
    await expect(page.getByLabel("E-Mail")).toBeVisible();
  });
});
