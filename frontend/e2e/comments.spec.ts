import { test, expect, type Page } from "@playwright/test";
import { SESSION_FILE, useOwnClientIp } from "./helpers";

async function openFirstReview(page: Page) {
  await page.goto("/buch");
  await page.locator("main a[id^='rezension-']").first().click();
  await expect(page.locator("#kommentare")).toBeVisible();
}

test.beforeEach(async ({ page }) => useOwnClientIp(page));

test.describe("Kommentare ohne Anmeldung", () => {
  test("zeigen die Aufforderung zum Anmelden", async ({ page }) => {
    await openFirstReview(page);
    await expect(page.getByText(/musst du angemeldet sein/i)).toBeVisible();
    await expect(page.locator("textarea")).toHaveCount(0);
  });
});

test.describe("Kommentare mit Anmeldung", () => {
  test.use({ storageState: SESSION_FILE });

  test("zu kurze Kommentare werden abgelehnt", async ({ page }) => {
    await openFirstReview(page);
    await page.locator("textarea").fill("Hi");
    await page.getByRole("button", { name: "Kommentar abschicken" }).click();
    await expect(page.getByText(/mindestens 3 Zeichen/i)).toBeVisible();
  });

  test("ein Kommentar wird zur Freigabe eingereicht", async ({ page }) => {
    await openFirstReview(page);
    await page.locator("textarea").fill("Das ist ein Testkommentar für den E2E-Test.");
    await page.getByRole("button", { name: "Kommentar abschicken" }).click();
    await expect(page.getByText("Kommentar eingereicht!")).toBeVisible();
  });
});

test.describe("Navigation & SEO", () => {
  test("Startseite zeigt Rezensionen", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("main article").first()).toBeVisible();
  });

  test("Kategorieseiten werden dargestellt", async ({ page }) => {
    for (const slug of ["buch", "film", "spiel", "musik", "event"]) {
      await page.goto(`/${slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  });

  test("Rezensionsseite enthält JSON-LD", async ({ page }) => {
    await openFirstReview(page);
    const jsonLd = JSON.parse(await page.locator('script[type="application/ld+json"]').innerHTML());
    expect(jsonLd["@type"]).toBe("Review");
  });

  test("unbekannte Adressen liefern 404", async ({ page }) => {
    for (const path of ["/buch/gibt-es-nicht", "/neuigkeiten/gibt-es-nicht", "/label/gibt-es-nicht", "/gibt-es-nicht"]) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(404);
    }
  });
});
