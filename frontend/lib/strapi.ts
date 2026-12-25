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
 * Only the fields a card needs. No comments: this data partly
 * goes to the browser (search).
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

/** Imported entries keep their original date, new ones have none. */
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
      // Changes from the Strapi admin show up even without a webhook.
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

/** The latest reviews, optionally with full text. */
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

/** All reviews, e.g. for the sitemap. */
export async function getAlleRezensionen(): Promise<Rezension[]> {
  return fetchAllStrapi<Rezension>(rezensionQuery({}), ["rezensionen"]);
}

/** All reviews of a type, optionally filtered by genre. */
export async function getRezensionenByType(
  type: RezensionType,
  params?: { sort?: string; genre?: string }
): Promise<Rezension[]> {
  return fetchAllStrapi<Rezension>(
    rezensionQuery({
      "filters[type][$eq]": type,
      ...(params?.genre ? { "filters[genres][name][$containsi]": params.genre } : {}),
      // Known values only: the sort order comes from the URL.
      sort: sortByDate(params?.sort === "publishedAt:asc" ? "asc" : "desc"),
    }),
    ["rezensionen"]
  );
}

/** Latest reviews of the same type without the current one. */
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

/** One review with all fields and only approved comments. */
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

// ─── Posts, terms, redirects ─────────────────

/** Loads all pages of a collection (Strapi returns at most 100 per request). */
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

/** Terms for which at least one published review exists. */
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
  
  // Return relative URLs (e.g. /uploads/...) so that they go through the
  // proxy via the Next.js rewrite in next.config.ts.
  // This avoids the strict "resolved to private ip" block in Next.js 14+
  return url;
}
