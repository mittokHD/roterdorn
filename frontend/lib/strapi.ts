import type {
  Rezension,
  LatestKommentar,
  StrapiResponse,
  RezensionType,
  Beitrag,
  Begriff,
  EditorialSectionSlug,
  Weiterleitung,
} from "./types";
import {
  STRAPI_INTERNAL_URL,
  STRAPI_API_TOKEN,
  STRAPI_WRITE_TOKEN,
} from "./config";

// ─── Auth Header Helpers ─────────────────────
// Exported so API routes can import them instead of duplicating the header logic.

/** Headers for read-only Strapi requests (uses the read-only API token). */
export function getStrapiReadHeaders(): HeadersInit {
  const h: HeadersInit = { "Content-Type": "application/json" };
  if (STRAPI_API_TOKEN) h.Authorization = `Bearer ${STRAPI_API_TOKEN}`;
  return h;
}

/** Headers for write Strapi requests (uses the write token). */
export function getStrapiWriteHeaders(): HeadersInit {
  const h: HeadersInit = { "Content-Type": "application/json" };
  if (STRAPI_WRITE_TOKEN) h.Authorization = `Bearer ${STRAPI_WRITE_TOKEN}`;
  return h;
}

// ─── Queries ─────────────────────────────────

/**
 * Nur die Felder, die eine Karte braucht. Keine Kommentare: Diese Daten gehen
 * teilweise an den Browser (Suche).
 */
const CARD_QUERY: Record<string, string> = {
  "fields[0]": "title",
  "fields[1]": "slug",
  "fields[2]": "type",
  "fields[3]": "rating",
  "fields[4]": "extraDetails",
  "fields[5]": "originalPublishedAt",
  "fields[6]": "publishedAt",
  "fields[7]": "updatedAt",
  "fields[8]": "createdAt",
  "populate[cover]": "true",
  "populate[autor][fields][0]": "name",
  "populate[genres][fields][0]": "name",
};

/** Importierte Beiträge behalten ihr Originaldatum, neue haben keines. */
function sortByDate(direction: "asc" | "desc" = "desc") {
  return `originalPublishedAt:${direction},publishedAt:${direction}`;
}

function rezensionQuery(params: Record<string, string>): string {
  return `/rezensionen?${new URLSearchParams({ ...CARD_QUERY, sort: sortByDate(), ...params })}`;
}

// ─── Base Fetch ──────────────────────────────

interface FetchOptions {
  tags?: string[];
  revalidate?: number;
}

/**
 * Performs a standard fetch request to the Strapi REST API.
 * 
 * @param path - The API endpoint path (e.g., '/rezensionen').
 * @param options - Fetch options including Next.js tags for caching and revalidation.
 * @returns A promise that resolves to the typed generic response `T`.
 * @throws An error if the response is not OK (e.g., 404 or 500).
 */
async function fetchStrapi<T>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  const url = `${STRAPI_INTERNAL_URL}/api${path}`;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (STRAPI_API_TOKEN) {
    headers.Authorization = `Bearer ${STRAPI_API_TOKEN}`;
  }

  const res = await fetch(url, {
    headers,
    next: {
      tags: options.tags || [],
      // Änderungen aus dem Strapi-Admin erscheinen auch ohne Webhook.
      revalidate: options.revalidate ?? 300,
    },
  });

  if (!res.ok) {
    console.error(`Strapi fetch error: ${res.status} ${res.statusText} — ${url}`);
    throw new Error(`Failed to fetch from Strapi: ${res.status}`);
  }

  return res.json();
}

// ─── Rezensionen ─────────────────────────────

/** Die neuesten Rezensionen, optional mit Volltext. */
export async function getRezensionen(params?: {
  pageSize?: number;
  withContent?: boolean;
}): Promise<StrapiResponse<Rezension>> {
  return fetchStrapi<StrapiResponse<Rezension>>(
    rezensionQuery({
      "pagination[pageSize]": String(params?.pageSize || 12),
      ...(params?.withContent ? { "fields[9]": "content" } : {}),
    }),
    { tags: ["rezensionen"] }
  );
}

/** Alle Rezensionen, z. B. für die Sitemap. */
export async function getAlleRezensionen(): Promise<Rezension[]> {
  return fetchAllStrapi<Rezension>(rezensionQuery({}), ["rezensionen"]);
}

/** Alle Rezensionen eines Typs, optional nach Genre gefiltert. */
export async function getRezensionenByType(
  type: RezensionType,
  params?: { sort?: string; genre?: string }
): Promise<Rezension[]> {
  return fetchAllStrapi<Rezension>(
    rezensionQuery({
      "filters[type][$eq]": type,
      ...(params?.genre ? { "filters[genres][name][$containsi]": params.genre } : {}),
      // Nur bekannte Werte: die Sortierung kommt aus der URL.
      sort: sortByDate(params?.sort === "publishedAt:asc" ? "asc" : "desc"),
    }),
    ["rezensionen"]
  );
}

/** Neueste Rezensionen desselben Typs ohne die aktuelle. */
export async function getSimilarRezensionen(
  type: RezensionType,
  currentSlug: string,
  limit = 4
): Promise<StrapiResponse<Rezension>> {
  return fetchStrapi<StrapiResponse<Rezension>>(
    rezensionQuery({
      "filters[type][$eq]": type,
      "filters[slug][$ne]": currentSlug,
      "pagination[pageSize]": String(limit),
    }),
    { tags: ["rezensionen"] }
  );
}

/** Eine Rezension mit allen Feldern und ausschließlich freigegebenen Kommentaren. */
export async function getRezensionBySlug(slug: string): Promise<Rezension | null> {
  const query = new URLSearchParams({
    "filters[slug][$eq]": slug,
    "populate[cover]": "true",
    "populate[autor][populate][avatar]": "true",
    "populate[genres]": "true",
    "populate[details]": "true",
    "populate[kommentare][filters][isApproved][$eq]": "true",
    "populate[kommentare][sort]": "createdAt:asc",
  });

  const response = await fetchStrapi<StrapiResponse<Rezension>>(
    `/rezensionen?${query}`,
    { tags: ["rezensionen", "kommentare"] }
  );
  return response.data[0] || null;
}

/** Titelsuche. */
export async function searchRezensionen(
  searchQuery: string,
  pageSize = 48
): Promise<StrapiResponse<Rezension>> {
  return fetchStrapi<StrapiResponse<Rezension>>(
    rezensionQuery({
      "filters[title][$containsi]": searchQuery,
      "pagination[pageSize]": String(pageSize),
    }),
    { tags: ["rezensionen"] }
  );
}

/**
 * Retrieves the latest approved comments with their linked review.
 */
export async function getLatestApprovedComments(limit = 5): Promise<LatestKommentar[]> {
  try {
    const query = new URLSearchParams({
      "filters[isApproved][$eq]": "true",
      sort: "createdAt:desc",
      "populate[rezension][fields][0]": "title",
      "populate[rezension][fields][1]": "slug",
      "populate[rezension][fields][2]": "type",
      "pagination[pageSize]": String(limit),
    });

    const data = await fetchStrapi<StrapiResponse<LatestKommentar>>(
      `/kommentare?${query}`,
      { tags: ["kommentare"] },
    );

    return data.data || [];
  } catch {
    return [];
  }
}

// ─── Beiträge, Begriffe, Weiterleitungen ─────

/** Lädt alle Seiten einer Collection (Strapi liefert höchstens 100 pro Anfrage). */
async function fetchAllStrapi<T>(path: string, tags: string[]): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; ; page++) {
    const { data, meta } = await fetchStrapi<StrapiResponse<T>>(
      `${path}&pagination[page]=${page}&pagination[pageSize]=100`,
      { tags, revalidate: 3600 },
    );
    items.push(...data);
    if (page >= meta.pagination.pageCount) return items;
  }
}

const BEITRAG_QUERY = "populate[rezension][populate][cover]=true&sort=originalPublishedAt:desc,publishedAt:desc";

export async function getBeitraege(section?: EditorialSectionSlug): Promise<Beitrag[]> {
  const filter = section ? `&filters[section][$eq]=${section}` : "";
  try {
    return await fetchAllStrapi<Beitrag>(`/beitraege?${BEITRAG_QUERY}${filter}`, ["beitraege"]);
  } catch {
    return [];
  }
}

export async function getBeitrag(section: EditorialSectionSlug, slug: string): Promise<Beitrag | null> {
  const value = encodeURIComponent(slug);
  const { data } = await fetchStrapi<StrapiResponse<Beitrag>>(
    `/beitraege?${BEITRAG_QUERY}&filters[section][$eq]=${section}` +
      `&filters[$or][0][slug][$eq]=${value}&filters[$or][1][legacySlug][$eq]=${value}`,
    { tags: ["beitraege"], revalidate: 3600 },
  );
  return data[0] || null;
}

export async function getBegriff(key: string): Promise<Begriff | null> {
  const { data } = await fetchStrapi<StrapiResponse<Begriff>>(
    `/begriffe?filters[key][$eq]=${encodeURIComponent(key)}`,
    { tags: ["begriffe"], revalidate: 3600 },
  );
  return data[0] || null;
}

/** Begriffe, zu denen mindestens eine veröffentlichte Rezension existiert. */
export async function getBegriffe(taxonomy?: string): Promise<Begriff[]> {
  const filter = taxonomy ? `&filters[taxonomy][$eq]=${encodeURIComponent(taxonomy)}` : "";
  const begriffe = await fetchAllStrapi<Begriff>(
    `/begriffe?populate[rezensionen][fields][0]=slug&sort=name:asc${filter}`,
    ["begriffe", "rezensionen"],
  );
  return begriffe.filter((begriff) => begriff.rezensionen?.length);
}

export async function getRezensionenByBegriff(key: string): Promise<Rezension[]> {
  return fetchAllStrapi<Rezension>(
    rezensionQuery({ "filters[begriffe][key][$eq]": key }),
    ["rezensionen", "begriffe"],
  );
}

/** Ziel eines alten URL-Slugs, falls vorhanden. */
export async function getWeiterleitung(from: string): Promise<Weiterleitung["rezension"]> {
  try {
    const { data } = await fetchStrapi<StrapiResponse<Weiterleitung>>(
      `/weiterleitungen?filters[from][$eq]=${encodeURIComponent(from)}&populate[rezension]=true`,
      { tags: ["rezensionen"], revalidate: 3600 },
    );
    return data[0]?.rezension || null;
  } catch {
    return null;
  }
}

// ─── Helpers ─────────────────────────────────

/**
 * Build the full URL for a Strapi media asset.
 * Strapi may return either a relative or absolute URL.
 */
export function getStrapiMediaUrl(url: string | undefined | null): string {
  if (!url) return "/placeholder.jpg";
  if (url.startsWith("http")) return url;
  
  // Wir geben relative URLs (z.B. /uploads/...) zurück, damit sie über den 
  // Next.js Rewrite in next.config.ts direkt durch den Proxy laufen.
  // Das verhindert den strengen "resolved to private ip" Block in Next.js 14+
  return url;
}
