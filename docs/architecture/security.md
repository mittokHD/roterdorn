---
type: Reference
title: "Security"
description: "Existing safeguards, admin rule and known gaps"
tags: [security]
sources:
  - resource: "../../frontend/lib/admin-auth.ts"
  - resource: "../../frontend/lib/rateLimit.ts"
  - resource: "../../frontend/lib/sanitize.ts"
  - resource: "../../frontend/next.config.ts"
  - resource: "../../backend/src/index.ts"
  - resource: "../../backend/config/plugins.ts"
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Safeguards

Paths relative to `frontend/`.

| Area | Safeguard | File |
|---|---|---|
| Session | httpOnly cookie `auth_token`, SameSite=Lax, Secure in production, 30 days | `lib/session.ts` |
| Rate limit | Comments 5/min, registration 3/min, login 10/min per IP and per account | `lib/rateLimit.ts` |
| Input | Validated before it is passed to Strapi | `lib/schemas.ts` |
| XSS | Allowlist sanitizer for CMS HTML, JSON-LD escaped | `lib/sanitize.ts`, `lib/utils.ts` |
| Headers | Content Security Policy, HSTS (1 year, without subdomains; for `/uploads` in `../backend/config/middlewares.ts`), nosniff, X-Frame-Options, Referrer-Policy | `next.config.ts` |
| Links | Detail fields and affiliate links only with `http://` or `https://` | `lib/admin-reviews.ts` |
| Uploads | Editorial form: only JPEG, PNG, WebP, GIF, AVIF. Strapi: no SVG, HTML, XML or JavaScript | `lib/admin-reviews.ts`, `../backend/config/plugins.ts` |
| Spam | Honeypot field, approval by the editorial team | `app/api/comments/route.ts` |

# Who is an admin

An admin is anyone whose Strapi role has the type `admin` (`lib/admin-auth.ts`). Every admin route checks this itself. The email address does not matter because registration does not verify it.

Strapi creates the role `Admin` with the required permissions on startup (`backend/src/index.ts`). Assign it under **Content Manager → User**. New accounts get the role `Authenticated`.

# Content Security Policy

Scripts, connections and form targets are limited to the own origin, frames to `www.youtube-nocookie.com`. New external services must be added in `next.config.ts`. `/uploads` keeps the stricter policy that Strapi sends.

# Known gaps

- The Content Security Policy allows inline scripts: nonces would disable static pages and ISR. It therefore does not stop injected inline scripts; the sanitizer does.
- The rate limit is held in memory (single instance only) and trusts the last entry of `X-Forwarded-For`.
- `dorn_db.sql` (email addresses, IP addresses, browser identifiers) is still in the Git history.
- On 2026-12-25 `npm audit` reported 32 findings in the backend (14 high), pinned inside Strapi.
