import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { REVALIDATION_SECRET } from "@/lib/config";

const TAGS = ["rezensionen", "beitraege", "begriffe", "kommentare"];

function matchesSecret(value: string | null): boolean {
  if (!REVALIDATION_SECRET || !value) return false;
  const digest = (input: string) => createHash("sha256").update(input).digest();
  return timingSafeEqual(digest(value), digest(REVALIDATION_SECRET));
}

export async function POST(request: Request) {
  if (!matchesSecret(request.headers.get("x-webhook-secret"))) {
    return NextResponse.json({ error: "Invalid webhook secret" }, { status: 401 });
  }

  // Sofort verfallen lassen: Der Webhook meldet eine bereits erfolgte Änderung.
  for (const tag of TAGS) revalidateTag(tag, { expire: 0 });

  return NextResponse.json({ revalidated: true, now: Date.now() });
}
