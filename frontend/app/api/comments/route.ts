import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";
import { STRAPI_INTERNAL_URL } from "@/lib/config";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { getDictionary, localeFromRequest } from "@/lib/i18n";
import { parseComment } from "@/lib/schemas";
import { getStrapiWriteHeaders } from "@/lib/strapi";

export async function POST(request: Request) {
  const locale = localeFromRequest(request);
  const messages = getDictionary(locale).api;

  try {
    // ── Rate limiting ────────────────────────────────────────────────────
    const ip = getClientIp(await headers());

    const { allowed, retryAfter } = checkRateLimit(`comment:${ip}`);
    if (!allowed) {
      return NextResponse.json(
        { error: messages.tooManyRequests(retryAfter) },
        { status: 429, headers: { "Retry-After": String(retryAfter) } }
      );
    }

    // ── Auth check ───────────────────────────────────────────────────────
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: messages.commentLoginRequired },
        { status: 401 }
      );
    }

    const userRes = await fetch(`${STRAPI_INTERNAL_URL}/api/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!userRes.ok) {
      return NextResponse.json(
        { error: messages.invalidSession },
        { status: 401 }
      );
    }

    const strapiUser = await userRes.json();

    // ── Input validation ─────────────────────────────────────────────────
    const body = await request.json().catch(() => null);
    const parsed = parseComment(body, locale);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.errors[0].message },
        { status: 400 }
      );
    }

    const { text, rezensionId, website } = parsed.data;

    // Honeypot: bots fill hidden fields, real users leave them empty.
    if (website.length > 0) {
      return NextResponse.json({ success: true, fake: true }, { status: 201 });
    }

    // ── Strapi write ─────────────────────────────────────────────────────
    const strapiRes = await fetch(`${STRAPI_INTERNAL_URL}/api/kommentare`, {
      method: "POST",
      headers: getStrapiWriteHeaders(),
      body: JSON.stringify({
        data: {
          name: strapiUser.username,
          text,
          isApproved: false,
          user: strapiUser.id,
          rezension: { connect: [rezensionId] },
        },
      }),
    });

    if (!strapiRes.ok) {
      const errorData = await strapiRes.json().catch(() => ({}));
      console.error("Strapi comment creation error:", errorData);
      return NextResponse.json(
        { error: messages.commentFailed },
        { status: 500 }
      );
    }

    const data = await strapiRes.json();
    return NextResponse.json({ success: true, data: data.data }, { status: 201 });
  } catch (error) {
    console.error("Comment proxy error:", error);
    return NextResponse.json(
      { error: messages.internal },
      { status: 500 }
    );
  }
}
