import type { Page } from "@playwright/test";

export const TEST_USER = {
  identifier: process.env.E2E_USER_EMAIL ?? "test@roterdorn.de",
  password: process.env.E2E_USER_PASSWORD ?? "testpassword123",
};

/** Session from auth.setup.ts: Strapi limits repeated logins per account. */
export const SESSION_FILE = "e2e/.auth/user.json";
export const ADMIN_SESSION_FILE = "e2e/.auth/admin.json";

/** A separate address per test so that tests do not push each other into the rate limit. */
export async function useOwnClientIp(page: Page) {
  const octet = () => Math.floor(Math.random() * 254) + 1;
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.${octet()}.${octet()}.${octet()}` });
}

export async function fillLogin(page: Page, identifier: string, password: string) {
  await page.goto("/login");
  await page.getByLabel(/E-Mail oder Benutzername/i).fill(identifier);
  await page.getByLabel(/Passwort/i).fill(password);
  await page.getByRole("main").getByRole("button", { name: "Anmelden" }).click();
}
