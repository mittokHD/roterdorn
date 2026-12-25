import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { STRAPI_INTERNAL_URL } from "@/lib/config";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { getDictionary, localeFromRequest } from "@/lib/i18n";
import { parseRegister } from "@/lib/schemas";
import { logger } from "@/lib/logger";
import { setSessionCookie } from "@/lib/session";

export async function POST(request: Request) {
  const locale = localeFromRequest(request);
  const messages = getDictionary(locale).api;

  try {
    // ── Rate limiting (3 registrations/min per IP) ────────────────────────
    const ip = getClientIp(await headers());

    const { allowed, retryAfter } = checkRateLimit(`register:${ip}`, 3);
    if (!allowed) {
      return NextResponse.json(
        { error: messages.tooManyRegistrations(retryAfter) },
        { status: 429, headers: { "Retry-After": String(retryAfter) } }
      );
    }

    // ── Input validation ─────────────────────────────────────────────────
    const body = await request.json().catch(() => null);
    const parsed = parseRegister(body, locale);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.errors[0].message },
        { status: 400 }
      );
    }

    const { username, email, password } = parsed.data;

    // ── Strapi registration ───────────────────────────────────────────────
    const strapiRes = await fetch(
      `${STRAPI_INTERNAL_URL}/api/auth/local/register`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      }
    );

    const data = await strapiRes.json();

    if (!strapiRes.ok) {
      const message = data?.error?.message || messages.registerFailed;
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const response = NextResponse.json({
      user: {
        id: data.user.id,
        username: data.user.username,
        email: data.user.email,
      },
    });

    setSessionCookie(response, data.jwt);

    return response;
  } catch (error) {
    logger.error("Register route error", error);
    return NextResponse.json({ error: messages.internal }, { status: 500 });
  }
}
