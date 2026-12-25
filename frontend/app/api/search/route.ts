import { NextResponse } from "next/server";
import { searchRezensionen } from "@/lib/strapi";

const MAX_QUERY_LENGTH = 100;

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim().slice(0, MAX_QUERY_LENGTH);

  if (!q) {
    return NextResponse.json({ data: [], total: 0 });
  }

  try {
    const response = await searchRezensionen(q);
    return NextResponse.json({ data: response.data, total: response.meta.pagination.total });
  } catch (err) {
    console.error("Search API Error:", err);
    return NextResponse.json({ error: "Fehler bei der Suche" }, { status: 500 });
  }
}
