# roterdorn.de

Monorepo für die Medienrezensions-Plattform **roterdorn.de** — Bücher, Filme, Musik, Spiele und Events.

**Stack:** Next.js 16 · Strapi v5 · PostgreSQL 16 · TypeScript · Docker

---

## Inhaltsverzeichnis

- [Architektur](#architektur)
- [Voraussetzungen](#voraussetzungen)
- [Setup](#setup)
- [Umgebungsvariablen](#umgebungsvariablen)
- [Projektstruktur](#projektstruktur)
- [Entwicklung](#entwicklung)
- [Testing](#testing)
- [API & Caching](#api--caching)
- [Git-Workflow & Releases](#git-workflow--releases)
- [Dokumentation](#dokumentation)

---

## Architektur

```
Browser
  │
  ▼
Next.js 16 (Port 3000)          — App Router, Server Components, ISR
  │  Server Components           → Datenabruf direkt von Strapi (intern)
  │  API Routes (/api/*)         → Proxy mit Auth, Rate Limiting, Validierung
  │
  ▼
Strapi v5 (Port 1337)           — Headless CMS, REST API, Admin Panel
  │
  ▼
PostgreSQL 16 (Port 5432)       — Persistente Datenhaltung
```

Das Frontend spricht **nie direkt** mit Strapi aus dem Browser. Alle schreibenden Operationen (Login, Kommentar) laufen über Next.js API-Routes, die Authentifizierung, Rate Limiting und Validierung kapseln.

---

## Voraussetzungen

Zum Starten genügt **Docker Desktop**. Für Legacy-Import, Tests und den Commit-Hook zusätzlich Node 22.

---

## Setup

### 1. Repository klonen

```bash
git clone https://github.com/mittokHD/roterdorn.git
cd roterdorn
```

### 2. Umgebungsvariablen anlegen

```bash
cp .env.example .env
```

Alle Pflichtfelder in `.env` ausfüllen — siehe [Umgebungsvariablen](#umgebungsvariablen).

### 3. Projekt starten

```bash
docker compose up --build
```

Beim ersten Start werden alle Images gebaut und Abhängigkeiten installiert (ca. 3–5 Minuten).

| Dienst | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Strapi Admin | http://localhost:1337/admin |
| Strapi REST API | http://localhost:1337/api |

### 4. Strapi einrichten (einmalig)

Nach dem ersten Start im Admin Panel:

1. Admin-Account erstellen unter http://localhost:1337/admin
2. **Settings → API Tokens** → Read-only Token erstellen → in `.env` als `STRAPI_API_TOKEN` eintragen
3. **Settings → API Tokens** → Full-access Token erstellen → in `.env` als `STRAPI_WRITE_TOKEN` eintragen
4. **Settings → Webhooks** → Webhook anlegen:
   - URL: `http://nextjs:3000/api/revalidate`
   - Header: `x-webhook-secret: <REVALIDATION_SECRET aus .env>`
   - Events: alle Eintrags-Ereignisse (auch Ändern, für die Freigabe von Kommentaren)
5. Admin-Konto für die Website: **Content Manager → User** → Konto mit einer Adresse aus `ADMIN_CROSSPOST_EMAILS` anlegen (Rolle `Authenticated`). Die öffentliche Registrierung lehnt diese Adressen ab.

### 5. Legacy-Daten importieren (einmalig)

Voraussetzung: `STRAPI_WRITE_TOKEN` ist in `.env` eingetragen. Die Skripte laufen auf dem Host (Node 22) und lesen über den Dienst `mysql-legacy` den WordPress-Dump `dorn_db.sql`. Er enthält personenbezogene Daten und gehört deshalb nicht ins Repository: vorher ins Projektverzeichnis legen.

```bash
docker compose --profile migration up -d mysql-legacy
cd migration
npm ci
npm start               # Rezensionen anlegen
npm run import:legacy   # Details, Redakteure, Begriffe, Weiterleitungen, Beiträge
```

`import:legacy` kann wiederholt werden: vorhandene Werte werden nicht überschrieben. Einzige Ausnahme: unveränderte Markdown-Texte aus früheren Läufen von `migrate.js` werden durch HTML ersetzt. Aktualisierte Rezensionen werden dabei neu veröffentlicht, also vorher offene Entwurfsänderungen klären.

### 6. Projekt beenden

```bash
docker compose down          # Container stoppen (Daten bleiben erhalten)
docker compose down -v       # Container + Volumes löschen (Datenbank zurücksetzen)
```

---

## Umgebungsvariablen

Alle Variablen werden in einer einzigen `.env`-Datei im Root-Verzeichnis gesetzt und von Docker Compose an die jeweiligen Container weitergegeben.

### Datenbank

| Variable | Beschreibung | Beispiel |
|---|---|---|
| `DATABASE_NAME` | Name der PostgreSQL-Datenbank | `roterdorn` |
| `DATABASE_USERNAME` | Datenbanknutzer | `postgres` |
| `DATABASE_PASSWORD` | Datenbankpasswort | `sicheres_passwort` |

### Strapi (Backend)

| Variable | Beschreibung | Generieren mit |
|---|---|---|
| `APP_KEYS` | Session-Keys (kommagetrennt) | `openssl rand -base64 32` (4×) |
| `API_TOKEN_SALT` | Salt für API-Token-Generierung | `openssl rand -base64 32` |
| `ADMIN_JWT_SECRET` | JWT-Secret für Admin-Panel | `openssl rand -base64 32` |
| `JWT_SECRET` | JWT-Secret für Users-Permissions | `openssl rand -base64 32` |
| `TRANSFER_TOKEN_SALT` | Salt für Transfer-Tokens | `openssl rand -base64 32` |
| `ENCRYPTION_KEY` | Verschlüsselungsschlüssel | `openssl rand -base64 32` |

### Frontend

| Variable | Beschreibung | Wert (lokal) |
|---|---|---|
| `NEXT_PUBLIC_STRAPI_URL` | Öffentliche Strapi-URL (Browser) | `http://localhost:1337` |
| `STRAPI_INTERNAL_URL` | Docker-interne Strapi-URL (Server) | `http://strapi:1337` |
| `STRAPI_API_TOKEN` | Read-only API Token (aus Strapi Admin) | — |
| `STRAPI_WRITE_TOKEN` | Write API Token für Kommentare | — |
| `REVALIDATION_SECRET` | Webhook-Secret für Cache-Invalidierung | `openssl rand -hex 32` |
| `NEXT_PUBLIC_SITE_URL` | Öffentliche Site-URL (SEO) | `http://localhost:3000` |

---

## Projektstruktur

| Pfad | Inhalt |
|---|---|
| `frontend/` | Next.js-Anwendung |
| `backend/` | Strapi |
| `migration/` | Einmaliger Import aus der WordPress-Datenbank |
| `docs/` | Wissensbasis, siehe [Dokumentation](#dokumentation) |
| `docker-compose.yml` | Lokale Entwicklungsumgebung |

---

## Entwicklung

```bash
docker compose up postgres strapi    # Nur Backend
docker compose up nextjs             # Frontend (startet Strapi mit)
docker compose logs -f nextjs
docker compose exec postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

Nach geänderten Abhängigkeiten (`package.json`) die Pakete in die Container-Volumes installieren:

```bash
docker compose build
docker compose run --rm nextjs npm ci
docker compose run --rm strapi npm ci
```

Die Compose-Umgebung ist nur für die Entwicklung gedacht (`npm run dev` / `strapi develop`), nicht für den Betrieb.

---

## Testing

Die GitHub-Action `CI` läuft bei jedem Push (und manuell unter **Actions → CI → Run workflow**):

| Job | Prüft |
|---|---|
| Frontend | Lint, Typen, Unit-Tests, Build |
| Backend | Typen |
| E2E | Strapi-Start, Migration mit erfundenen Testdaten (`migration/fixtures/`), Browser-Tests auf Desktop und Mobil |

Schlägt ein Browser-Test fehl, hängen Bericht und Strapi-Log als Artefakt `e2e-bericht` am Lauf.

Lokal:

```bash
cd frontend
npm ci
npm run lint
npm run typecheck
npm run test:run
```

E2E-Tests brauchen das laufende Projekt mit mindestens einer Buch-Rezension und ein Testkonto:

```bash
npx playwright install chromium
E2E_USER_EMAIL=test@example.com E2E_USER_PASSWORD=... npm run test:e2e
```

Sie legen Testkommentare an; nicht gegen die Produktion ausführen.

---

## API & Caching

Abfragen an Strapi werden gecacht (5 Minuten bis 1 Stunde) und per Webhook sofort verworfen. Manuell, z. B. nach einem Import:

```bash
curl -X POST http://localhost:3000/api/revalidate -H "x-webhook-secret: <REVALIDATION_SECRET>"
```

### Sicherheit

| Schicht | Maßnahme |
|---|---|
| Sitzung | httpOnly-Cookie |
| Rate Limit | Kommentare 5/min, Login 10/min (je IP und je Konto), Registrierung 3/min |
| Eingaben | `lib/schemas.ts` |
| XSS | Allowlist-Sanitizer (`sanitize-html`) für CMS-HTML |
| Admin | Adressen aus `ADMIN_CROSSPOST_EMAILS`, gegen Selbstregistrierung gesperrt |
| Spam | Honeypot im Kommentarformular, Freigabe durch die Redaktion |

---

## Git-Workflow & Releases

`main` enthält den veröffentlichten Stand, `dev` die laufende Arbeit. Arbeitsbranches zweigen von `dev` ab. Commit-Nachrichten folgen Conventional Commits; den lokalen Prüf-Hook einmal aktivieren:

```bash
git config core.hooksPath .githooks
```

Gemini prüft jeden Pull Request. Pull Requests nach `dev` werden bei grüner CI und ohne Blocker automatisch gemergt, Unfertiges daher als Draft öffnen.

Ein Merge von `dev` nach `main` (mit Merge-Commit) erzeugt automatisch eine SemVer-Version samt GitHub-Release. Details: [Git-Workflow](./docs/playbooks/git-workflow.md), [Release](./docs/playbooks/release.md).

---

## Dokumentation

Die ausführliche Doku liegt in [`docs/`](./docs/index.md) im Open Knowledge Format. Anleitung für KI-Agenten: [AGENTS.md](./AGENTS.md).

---

## Lizenz

© roterdorn.de — Alle Rechte vorbehalten.
