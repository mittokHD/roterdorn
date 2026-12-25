# AGENTS.md

Anleitung für KI-Agenten in diesem Repository. Claude Code liest sie über `CLAUDE.md`.

## Projekt

roterdorn.de, eine Plattform für Rezensionen: `frontend/` (Next.js 16), `backend/` (Strapi 5, PostgreSQL 16), `migration/` (einmaliger WordPress-Import). Oberfläche, Kommentare und Doku sind deutsch.

## Wissen

Vor Änderungen in [docs/index.md](docs/index.md) nachsehen (Open Knowledge Format). Ändert sich Verhalten, im selben Pull Request die passende Datei in `docs/` anpassen und eine Zeile in `docs/log.md` ergänzen.

## Befehle

| Wo | Prüfen |
|---|---|
| `frontend/` | `npm run lint && npm run typecheck && npm run test:run && npm run build` |
| `backend/` | `npm run typecheck` |
| Wurzel | `node .github/scripts/docs-check.mjs` |

Abhängigkeiten immer mit `npm ci`. E2E-Tests und Starten: [docs/playbooks/](docs/playbooks/).

## Git

- `main` enthält Releases, `dev` ist die Integration. Arbeitsbranches (`feat/…`, `fix/…`, `chore/…`) zweigen von `dev` ab, Pull Requests gehen nach `dev`.
- Nicht direkt auf `main` oder `dev` committen, keine Historie umschreiben.
- Ein PR nach `dev` wird bei grüner CI und Gemini-Freigabe automatisch gemergt. Unfertiges als Draft öffnen.
- Commit-Nachrichten und PR-Titel nach Conventional Commits, Details in [docs/playbooks/git-workflow.md](docs/playbooks/git-workflow.md).
- Versionen vergibt die Pipeline. Keine Tags setzen, keine `version`-Felder anpassen.

## Regeln

- Keine Secrets, `.env`-Dateien oder Datenbank-Dumps committen. Testdaten liegen erfunden in `migration/fixtures/`.
- Next.js 16 weicht von älteren Versionen ab: vor dem Schreiben die Anleitungen in `frontend/node_modules/next/dist/docs/` lesen.
- Strapi liefert höchstens 100 Einträge pro Anfrage: paginieren.
- CMS-HTML nur über `renderReviewHtml` ausgeben.
- Listenabfragen ohne Volltext und Kommentare; Kommentare nur mit `isApproved`.
- Kein `loading.tsx` oberhalb einer Seite, die `notFound()` aufruft.
- Jede Admin-Route prüft die Berechtigung selbst.
