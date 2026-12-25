import { test, expect } from "@playwright/test";
import { ADMIN_SESSION_FILE, useOwnClientIp } from "./helpers";

// Prüft Migration und Redaktion gegen migration/fixtures/wp-mini.sql (Pipeline).
test.skip(!process.env.E2E_FIXTURE, "Braucht die Testdaten aus migration/fixtures.");

test.beforeEach(async ({ page }) => useOwnClientIp(page));

test.describe("Migrierte Inhalte", () => {
  test("Rezension zeigt Absätze, Detailzeilen und Affiliate-Link", async ({ page }) => {
    await page.goto("/buch/testbuch-eins");
    await expect(page.locator(".prose-custom p")).toHaveText([
      "Erster Absatz mit Umlauten: äöü.",
      "Zweiter Absatz.",
    ]);
    await expect(page.getByText("978-0-00-000000-0")).toBeVisible();
    await expect(page.getByRole("link", { name: "Bei Amazon ansehen" })).toBeVisible();
  });

  test("Begriffsseite listet die Rezension", async ({ page }) => {
    await page.goto("/buchautor/erika-beispiel");
    await expect(page.getByRole("main")).toContainText("Testbuch Eins");
  });

  test("alte Adresse wird dauerhaft weitergeleitet", async ({ request }) => {
    const response = await request.get("/buch/testbuch-alt", { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers().location).toContain("/buch/testbuch-eins");
  });

  test("Neuigkeit und Event-Genre sind vorhanden", async ({ page }) => {
    await page.goto("/neuigkeiten");
    await expect(page.getByRole("main")).toContainText("Testmeldung");
    await page.goto("/event?genre=Konzert");
    await expect(page.getByRole("main")).toContainText("Testkonzert");
  });
});

test.describe("Redaktion", () => {
  test("Admin-API ist ohne Anmeldung gesperrt", async ({ request }) => {
    const response = await request.post("/api/admin/rezensionen", { multipart: { title: "x" } });
    expect(response.status()).toBe(401);
  });

  test("Redaktionsadresse kann nicht registriert werden", async ({ request }) => {
    const response = await request.post("/api/auth/register", {
      data: { username: "fremd", email: process.env.E2E_ADMIN_EMAIL, password: "geheim123" },
    });
    expect(response.status()).toBe(400);
  });

});

test.describe("Redaktion angemeldet", () => {
  test.use({ storageState: ADMIN_SESSION_FILE });

  test("neuer Beitrag lässt sich anlegen und veröffentlichen", async ({ page }) => {
    const title = `Pipeline Beitrag ${Date.now()}`;

    await page.goto("/admin/beitraege/neu");
    await page.getByLabel("Titel", { exact: true }).fill(title);
    await page.locator("textarea[name='content']").fill("<p>Inhalt aus dem Redaktionstest.</p>");
    await page.locator("select[name='publish']").selectOption("true");
    await page.getByRole("button", { name: "Beitrag speichern" }).click();
    await expect(page.getByText("Beitrag wurde gespeichert.")).toBeVisible();

    await page.getByRole("link", { name: "Beitrag ansehen" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  });
});
