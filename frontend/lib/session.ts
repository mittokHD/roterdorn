import type { NextResponse } from "next/server";

const THIRTY_DAYS = 60 * 60 * 24 * 30;

/** Setzt das Sitzungs-Cookie; ein leerer Wert meldet ab. */
export function setSessionCookie(response: NextResponse, jwt: string) {
  response.cookies.set("auth_token", jwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: jwt ? THIRTY_DAYS : 0,
  });
}
