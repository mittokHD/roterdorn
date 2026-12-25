import type { Page } from "@playwright/test";

export const TEST_USER = {
  identifier: process.env.E2E_USER_EMAIL ?? "test@roterdorn.de",
  password: process.env.E2E_USER_PASSWORD ?? "testpassword123",
};

/** Sitzung aus auth.setup.ts: Strapi begrenzt wiederholte Anmeldungen je Konto. */
export const SESSION_FILE = "e2e/.auth/user.json";
export const ADMIN_SESSION_FILE = "e2e/.auth/admin.json";

/** Eigene Adresse je Test, damit sich die Tests nicht gegenseitig ins Rate Limit treiben. */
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
