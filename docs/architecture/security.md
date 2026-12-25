---
type: Reference
title: "Security"
description: "Existing safeguards, admin rule and known gaps"
tags: [security]
sources:
  - resource: "../../frontend/lib/admin-auth.ts"
  - resource: "../../frontend/lib/rateLimit.ts"
  - resource: "../../frontend/lib/sanitize.ts"
  - resource: "../../backend/src/middlewares/reserved-emails.ts"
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
| Headers | nosniff, X-Frame-Options, Referrer-Policy | `next.config.ts` |
| Spam | Honeypot field, approval by the editorial team | `app/api/comments/route.ts` |

# Who is an admin

An admin is anyone whose email is in `ADMIN_CROSSPOST_EMAILS` **or** whose Strapi role contains "admin" in its name or type (`lib/admin-auth.ts`). Every admin route checks this itself. Public registration rejects the listed addresses.

# Known gaps

- No Content Security Policy.
- The rate limit is held in memory (single instance only) and trusts the last entry of `X-Forwarded-For`.
- `dorn_db.sql` (email addresses, IP addresses, browser identifiers) is still in the Git history.
- On 2026-12-25 `npm audit` reported 32 findings in the backend (14 high), pinned inside Strapi.
