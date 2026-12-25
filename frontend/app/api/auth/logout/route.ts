import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/session";

export async function POST() {
  const response = NextResponse.json({ success: true });
  setSessionCookie(response, "");
  return response;
}
