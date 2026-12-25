/**
 * Richtet ein leeres Strapi für die E2E-Tests ein: API-Tokens, Testkonto und
 * Redaktionskonto. Nur für Wegwerf-Umgebungen.
 */
import { appendFileSync } from "node:fs";

const {
  STRAPI_URL = "http://127.0.0.1:1337",
  E2E_USER_EMAIL,
  E2E_USER_PASSWORD,
  E2E_ADMIN_EMAIL,
  GITHUB_ENV,
} = process.env;

async function post(path, body, token) {
  return request(path, { method: "POST", body: JSON.stringify(body) }, token);
}

async function request(path, init = {}, token) {
  const response = await fetch(`${STRAPI_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`${path}: ${response.status} ${JSON.stringify(payload.error || payload)}`);
  }
  return payload;
}

const owner = { email: "owner@example.com", password: E2E_USER_PASSWORD };
await post("/admin/register-admin", { ...owner, firstname: "CI", lastname: "CI" });
const jwt = (await post("/admin/login", owner)).data.token;

async function createToken(name, type) {
  const { data } = await post("/admin/api-tokens", { name, type, lifespan: null }, jwt);
  console.log(`::add-mask::${data.accessKey}`);
  return data.accessKey;
}

const readToken = await createToken("ci-read", "read-only");
const writeToken = await createToken("ci-write", "full-access");

await post("/api/auth/local/register", {
  username: "testkonto",
  email: E2E_USER_EMAIL,
  password: E2E_USER_PASSWORD,
});

// Die Redaktionsadresse ist für die Registrierung gesperrt, daher direkt anlegen.
const { roles } = await request("/api/users-permissions/roles", {}, writeToken);
await post(
  "/api/users",
  {
    username: "redaktion",
    email: E2E_ADMIN_EMAIL,
    password: E2E_USER_PASSWORD,
    role: roles.find((role) => role.type === "authenticated").id,
    confirmed: true,
  },
  writeToken,
);

const env = `STRAPI_API_TOKEN=${readToken}\nSTRAPI_WRITE_TOKEN=${writeToken}\n`;
if (GITHUB_ENV) appendFileSync(GITHUB_ENV, env);
else process.stdout.write(env);
