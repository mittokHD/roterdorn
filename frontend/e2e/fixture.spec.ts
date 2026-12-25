import { test, expect } from "@playwright/test";
import { ADMIN_SESSION_FILE, useOwnClientIp } from "./helpers";

// Checks migration and editorial features against migration/fixtures/wp-mini.sql (pipeline).
test.skip(!process.env.E2E_FIXTURE, "Needs the test data from migration/fixtures.");

test.beforeEach(async ({ page }) => useOwnClientIp(page));

test.describe("Migrated content", () => {
  test("review shows paragraphs, detail rows and affiliate link", async ({ page }) => {
    await page.goto("/buch/testbuch-eins");
    await expect(page.locator(".prose-custom p")).toHaveText([
      "Erster Absatz mit Umlauten: äöü.",
      "Zweiter Absatz.",
    ]);
    await expect(page.getByText("978-0-00-000000-0")).toBeVisible();
    await expect(page.getByRole("link", { name: "Bei Amazon ansehen" })).toBeVisible();
  });

  test("term page lists the review", async ({ page }) => {
    await page.goto("/buchautor/erika-beispiel");
    await expect(page.getByRole("main")).toContainText("Testbuch Eins");
  });

  test("old address is permanently redirected", async ({ request }) => {
    const response = await request.get("/buch/testbuch-alt", { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers().location).toContain("/buch/testbuch-eins");
  });

  test("news post and event genre exist", async ({ page }) => {
    await page.goto("/neuigkeiten");
    await expect(page.getByRole("main")).toContainText("Testmeldung");
    await page.goto("/event?genre=Konzert");
    await expect(page.getByRole("main")).toContainText("Testkonzert");
  });
});

test.describe("Editorial", () => {
  test("admin API is locked without login", async ({ request }) => {
    const response = await request.post("/api/admin/rezensionen", { multipart: { title: "x" } });
    expect(response.status()).toBe(401);
  });

  test("editorial address cannot be registered", async ({ request }) => {
    const response = await request.post("/api/auth/register", {
      data: { username: "fremd", email: process.env.E2E_ADMIN_EMAIL, password: "geheim123" },
    });
    expect(response.status()).toBe(400);
  });

});

test.describe("Editorial logged in", () => {
  test.use({ storageState: ADMIN_SESSION_FILE });

  test("a new post can be created and published", async ({ page }) => {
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
