import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { STRAPI_INTERNAL_URL } from "@/lib/config";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { getDictionary, localeFromRequest } from "@/lib/i18n";
import { parseLogin } from "@/lib/schemas";
import { logger } from "@/lib/logger";
import { setSessionCookie } from "@/lib/session";
import { isAdminUser } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const locale = localeFromRequest(request);
  const messages = getDictionary(locale).api;

  try {
    // ── Rate limiting (10 attempts/min per IP) ────────────────────────────
    const ip = getClientIp(await headers());

    const { allowed, retryAfter } = checkRateLimit(`login:${ip}`, 10);
    if (!allowed) {
      return NextResponse.json(
        { error: messages.tooManyLogins(retryAfter) },
        { status: 429, headers: { "Retry-After": String(retryAfter) } }
      );
    }

    // ── Input validation ─────────────────────────────────────────────────
    const body = await request.json().catch(() => null);
    const parsed = parseLogin(body, locale);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.errors[0].message },
        { status: 400 }
      );
    }

    const { identifier, password } = parsed.data;

    // Also limit per account: a changing IP then does not help with guessing.
    const account = checkRateLimit(`login-account:${identifier.toLowerCase()}`, 10);
    if (!account.allowed) {
      return NextResponse.json(
        { error: messages.tooManyLogins(account.retryAfter) },
        { status: 429, headers: { "Retry-After": String(account.retryAfter) } }
      );
    }

    // ── Strapi authentication ─────────────────────────────────────────────
    const strapiRes = await fetch(`${STRAPI_INTERNAL_URL}/api/auth/local`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });

    const data = await strapiRes.json();

    if (!strapiRes.ok) {
      const message = data?.error?.message || messages.loginFailed;
      return NextResponse.json({ error: message }, { status: 401 });
    }

    let userWithRole = data.user;
    try {
      const meRes = await fetch(`${STRAPI_INTERNAL_URL}/api/users/me?populate=role`, {
        headers: { Authorization: `Bearer ${data.jwt}` },
      });
      if (meRes.ok) userWithRole = await meRes.json();
    } catch {
      userWithRole = data.user;
    }

    const response = NextResponse.json({
      user: {
        id: userWithRole.id,
        username: userWithRole.username,
        email: userWithRole.email,
        isAdmin: isAdminUser(userWithRole),
      },
    });

    setSessionCookie(response, data.jwt);

    return response;
  } catch (error) {
    logger.error("Login route error", error);
    return NextResponse.json({ error: messages.internal }, { status: 500 });
  }
}
