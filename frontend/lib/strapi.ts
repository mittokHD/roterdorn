import type {
  Rezension,
  Genre,
  LatestKommentar,
  StrapiResponse,
  StrapiSingleResponse,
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

// ─── Strapi Query Builder ────────────────────

/**
 * Builds a Strapi REST API query string from structured params.
 * Replaces fragile manual string concatenation with a type-safe builder.
 */
function buildQuery(params: {
  populate?: Record<string, boolean | Record<string, boolean>>;
  filters?: Record<string, Record<string, string>>;
  sort?: string;
  pagination?: { page: number; pageSize: number };
}): string {
  const parts: string[] = [];

  // Populate
  if (params.populate) {
    for (const [key, value] of Object.entries(params.populate)) {
      if (typeof value === "object") {
        for (const [subKey, subVal] of Object.entries(value)) {
          parts.push(`populate[${key}][populate][${subKey}]=${subVal}`);
        }
      } else {
        parts.push(`populate[${key}]=${value}`);
      }
    }
  }

  // Filters — supports dot-notation keys for relations, e.g. "genres.name" -> filters[genres][name]
  if (params.filters) {
    for (const [field, operators] of Object.entries(params.filters)) {
      const fieldKey = field.split(".").map((f) => `[${f}]`).join("");
      for (const [op, val] of Object.entries(operators)) {
        parts.push(`filters${fieldKey}[${op}]=${encodeURIComponent(val)}`);
      }
    }
  }

  // Sort — importierte Beiträge behalten ihr Originaldatum, neue haben keines.
  if (params.sort) {
    const sort = params.sort.replace(/^publishedAt:(asc|desc)$/, "originalPublishedAt:$1,publishedAt:$1");
    parts.push(`sort=${sort}`);
  }

  // Pagination
  if (params.pagination) {
    parts.push(`pagination[page]=${params.pagination.page}`);
    parts.push(`pagination[pageSize]=${params.pagination.pageSize}`);
  }

  return parts.join("&");
}

/** Standard populate config for Rezensionen — cover, autor+avatar, genres, kommentare, details */
const REZENSION_POPULATE: Record<string, boolean | Record<string, boolean>> = {
  cover: true,
  autor: { avatar: true },
  genres: true,
  kommentare: true,
  details: true,
};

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
      ...(options.revalidate !== undefined
        ? { revalidate: options.revalidate }
        : {}),
    },
  });

  if (!res.ok) {
    console.error(`Strapi fetch error: ${res.status} ${res.statusText} — ${url}`);
    throw new Error(`Failed to fetch from Strapi: ${res.status}`);
  }

  return res.json();
}

// ─── Rezensionen ─────────────────────────────

/**
 * Retrieves a paginated list of all reviews (Rezensionen).
 * 
 * @param params - Optional parameters for pagination and sorting.
 * @returns A promise that resolves to a Strapi response containing the reviews.
 */
export async function getRezensionen(params?: {
  page?: number;
  pageSize?: number;
  sort?: string;
}): Promise<StrapiResponse<Rezension>> {
  const query = buildQuery({
    populate: REZENSION_POPULATE,
    sort: params?.sort || "publishedAt:desc",
    pagination: { page: params?.page || 1, pageSize: params?.pageSize || 12 },
  });

  return fetchStrapi<StrapiResponse<Rezension>>(
    `/rezensionen?${query}`,
    { tags: ["rezensionen"] }
  );
}

/**
 * Retrieves a paginated list of reviews filtered by a specific type (e.g., 'buch', 'film').
 * Also allows optional filtering by genre.
 * 
 * @param type - The specific type of review to fetch.
 * @param params - Optional parameters for pagination, sorting, and genre filtering.
 * @returns A promise that resolves to a Strapi response containing the filtered reviews.
 */
export async function getRezensionenByType(
  type: RezensionType,
  params?: { page?: number; pageSize?: number; sort?: string; genre?: string }
): Promise<StrapiResponse<Rezension>> {
  const filters: Record<string, Record<string, string>> = {
    type: { $eq: type },
  };
  if (params?.genre) {
    filters["genres.name"] = { $containsi: params.genre };
  }

  const query = buildQuery({
    populate: REZENSION_POPULATE,
    filters,
    sort: params?.sort || "publishedAt:desc",
    pagination: { page: params?.page || 1, pageSize: params?.pageSize || 100 },
  });

  return fetchStrapi<StrapiResponse<Rezension>>(
    `/rezensionen?${query}`,
    { tags: ["rezensionen"] }
  );
}

/**
 * Retrieves reviews similar to the current one, based on the same type, excluding the current review.
 * 
 * @param type - The type of the current review.
 * @param currentSlug - The slug of the current review (to exclude it from the results).
 * @param limit - The maximum number of similar reviews to return (defaults to 4).
 * @returns A promise that resolves to a Strapi response containing similar reviews.
 */
export async function getSimilarRezensionen(
  type: RezensionType,
  currentSlug: string,
  limit = 4
): Promise<StrapiResponse<Rezension>> {
  const query = buildQuery({
    populate: REZENSION_POPULATE,
    filters: {
      type: { $eq: type },
      slug: { $ne: currentSlug },
    },
    sort: "publishedAt:desc",
    pagination: { page: 1, pageSize: limit },
  });

  return fetchStrapi<StrapiResponse<Rezension>>(
    `/rezensionen?${query}`,
    { tags: ["rezensionen"] }
  );
}

/**
 * Retrieves a list of all available genres.
 * 
 * @returns A promise that resolves to an array of genres.
 */
export async function getGenres(): Promise<Genre[]> {
  try {
    const data = await fetchStrapi<StrapiResponse<Genre>>(
      `/genres?sort=name:asc&pagination[pageSize]=100`,
      { tags: ["genres"], revalidate: 3600 }
    );
    return data.data || [];
  } catch {
    return [];
  }
}

/**
 * Retrieves a single review by its unique slug.
 * 
 * @param slug - The unique slug of the review.
 * @returns A promise that resolves to a Strapi response containing the review.
 */
export async function getRezensionBySlug(
  slug: string
): Promise<StrapiSingleResponse<Rezension[]>> {
  const query = buildQuery({
    populate: REZENSION_POPULATE,
    filters: { slug: { $eq: slug } },
  });

  return fetchStrapi<StrapiSingleResponse<Rezension[]>>(
    `/rezensionen?${query}`,
    { tags: ["rezensionen"] }
  );
}

/**
 * Searches for reviews based on a specific search query matching the title.
 * 
 * @param searchQuery - The text query to search for within review titles.
 * @param params - Optional parameters for pagination.
 * @returns A promise that resolves to a Strapi response containing the search results.
 */
export async function searchRezensionen(
  searchQuery: string,
  params?: { page?: number; pageSize?: number }
): Promise<StrapiResponse<Rezension>> {
  const query = buildQuery({
    populate: REZENSION_POPULATE,
    filters: { title: { $containsi: searchQuery } },
    sort: "publishedAt:desc",
    pagination: { page: params?.page || 1, pageSize: params?.pageSize || 12 },
  });

  return fetchStrapi<StrapiResponse<Rezension>>(
    `/rezensionen?${query}`,
    { tags: ["rezensionen"] }
  );
}

/**
 * Retrieves the latest approved comments with their linked review.
 */
export async function getLatestApprovedComments(limit = 5): Promise<LatestKommentar[]> {
  try {
    const query = [
      "filters[isApproved][$eq]=true",
      "sort=createdAt:desc",
      "populate[rezension]=true",
      `pagination[pageSize]=${limit}`,
    ].join("&");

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
    `/rezensionen?populate[cover]=true&populate[autor]=true` +
      `&filters[begriffe][key][$eq]=${encodeURIComponent(key)}` +
      `&sort=originalPublishedAt:desc,publishedAt:desc`,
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
