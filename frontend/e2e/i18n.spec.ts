import { test, expect } from "@playwright/test";
import { useOwnClientIp } from "./helpers";

test.beforeEach(async ({ page }) => useOwnClientIp(page));

test.describe("Language", () => {
  test("German URLs have no prefix, English ones start with /en", async ({ page }) => {
    await page.goto("/buch");
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bücher");

    await page.locator("#language-switcher").click();
    await expect(page).toHaveURL(/\/en\/buch$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Books");

    await page.locator("#language-switcher").click();
    await expect(page).toHaveURL(/:\d+\/buch$/);
  });

  test("links keep the language", async ({ page }) => {
    await page.goto("/en");
    await page.locator("#hero-cta").click();
    await expect(page).toHaveURL(/\/en\/suche$/);
    await expect(page.getByRole("main")).toContainText("Search all reviews by title.");
  });

  test("redirects for /de, /en/admin and old addresses", async ({ request }) => {
    for (const [from, to] of [
      ["/de/buch", "/buch"],
      ["/en/admin/beitraege", "/admin/beitraege"],
      ["/en/konzert", "/en/event?genre=Konzert"],
    ]) {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status(), from).toBe(308);
      expect(response.headers().location, from).toMatch(new RegExp(`${to.replace("?", "\\?")}$`));
    }
  });

  test("errors from the API are translated", async ({ page }) => {
    await page.goto("/en/login");
    await page.getByLabel("Email or username").fill("nobody@example.com");
    await page.getByLabel("Password").fill("abc");
    await page.getByRole("main").getByRole("button", { name: "Log in" }).click();
    await expect(page.getByRole("main")).toContainText("The password must be at least 6 characters long.");
  });

  test("unknown addresses return a 404 page in the same language", async ({ page }) => {
    for (const path of ["/en/does-not-exist", "/en/a/b/c"]) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(404);
      await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    }
    const response = await page.goto("/a/b/c");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Seite nicht gefunden" })).toBeVisible();
  });
});
