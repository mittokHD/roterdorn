import { test, expect, type Page } from "@playwright/test";
import { SESSION_FILE, useOwnClientIp } from "./helpers";

async function openFirstReview(page: Page) {
  await page.goto("/buch");
  await page.locator("main a[id^='rezension-']").first().click();
  await expect(page.locator("#kommentare")).toBeVisible();
}

test.beforeEach(async ({ page }) => useOwnClientIp(page));

test.describe("Comments without login", () => {
  test("show the login prompt", async ({ page }) => {
    await openFirstReview(page);
    await expect(page.getByText(/musst du angemeldet sein/i)).toBeVisible();
    await expect(page.locator("textarea")).toHaveCount(0);
  });
});

test.describe("Comments with login", () => {
  test.use({ storageState: SESSION_FILE });

  test("comments that are too short are rejected", async ({ page }) => {
    await openFirstReview(page);
    await page.locator("textarea").fill("Hi");
    await page.getByRole("button", { name: "Kommentar abschicken" }).click();
    await expect(page.getByText(/mindestens 3 Zeichen/i)).toBeVisible();
  });

  test("a comment is submitted for approval", async ({ page }) => {
    await openFirstReview(page);
    await page.locator("textarea").fill("Das ist ein Testkommentar für den E2E-Test.");
    await page.getByRole("button", { name: "Kommentar abschicken" }).click();
    await expect(page.getByText("Kommentar eingereicht!")).toBeVisible();
  });
});

test.describe("Navigation & SEO", () => {
  test("home page shows reviews", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("main article").first()).toBeVisible();
  });

  test("category pages render", async ({ page }) => {
    for (const slug of ["buch", "film", "spiel", "musik", "event"]) {
      await page.goto(`/${slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  });

  test("review page contains JSON-LD", async ({ page }) => {
    await openFirstReview(page);
    const jsonLd = JSON.parse(await page.locator('script[type="application/ld+json"]').innerHTML());
    expect(jsonLd["@type"]).toBe("Review");
  });

  test("unknown addresses return 404", async ({ page }) => {
    for (const path of ["/buch/gibt-es-nicht", "/neuigkeiten/gibt-es-nicht", "/label/gibt-es-nicht", "/gibt-es-nicht"]) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(404);
    }
  });
});
