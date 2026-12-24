// ─── Strapi Media ────────────────────────────
export interface StrapiMedia {
  id: number;
  url: string;
  alternativeText: string | null;
  name: string;
  width: number;
  height: number;
  formats: {
    thumbnail?: StrapiMediaFormat;
    small?: StrapiMediaFormat;
    medium?: StrapiMediaFormat;
    large?: StrapiMediaFormat;
  } | null;
}

export interface StrapiMediaFormat {
  url: string;
  width: number;
  height: number;
}

// ─── Content Types ───────────────────────────

export type RezensionType = "Buch" | "Film" | "Musik" | "Spiel" | "Event";

export interface Rezension {
  id: number;
  documentId: string;
  title: string;
  slug: string;
  content: string;
  rating: number | null;
  type: RezensionType;
  cover: StrapiMedia | null;
  autor: Autor | null;
  genres: Genre[];
  kommentare: Kommentar[];
  details: DetailComponent[];
  extraDetails?: DetailRow[] | null;
  affiliateLinks?: AffiliateLink[] | null;
  /** Veröffentlichungsdatum aus dem Altsystem; leer bei neuen Beiträgen. */
  originalPublishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface DetailRow {
  label: string;
  values: Array<{
    label: string;
    href?: string;
    slug?: string;
  }>;
}

export interface AffiliateLink {
  label: string;
  url: string;
  provider?: string;
}

export interface Autor {
  id: number;
  documentId: string;
  name: string;
  bio: string | null;
  avatar: StrapiMedia | null;
}

export interface Genre {
  id: number;
  documentId: string;
  name: string;
  slug: string;
}

export interface Kommentar {
  id: number;
  documentId: string;
  name: string;
  text: string;
  isApproved: boolean;
  createdAt: string;
  /** The Strapi user who authored this comment. Optional for backwards compatibility with legacy comments. */
  user?: {
    id: number;
    username: string;
  } | null;
}

export interface LatestKommentar extends Kommentar {
  rezension?: Pick<Rezension, "id" | "documentId" | "title" | "slug" | "type"> | null;
}

export type EditorialSectionSlug = "neuigkeiten" | "artikel" | "interview";

export interface Beitrag {
  id: number;
  documentId: string;
  title: string;
  slug: string;
  legacySlug: string | null;
  section: EditorialSectionSlug;
  reviewType: RezensionType;
  editor: string | null;
  originalPublishedAt: string | null;
  publishedAt: string | null;
  excerpt: string | null;
  content: string | null;
  /** Gesetzt, wenn der Beitrag selbst eine Rezension ist; dann liegt der Text dort. */
  rezension?: Pick<Rezension, "slug" | "type" | "cover"> | null;
}

export interface Begriff {
  id: number;
  documentId: string;
  key: string;
  taxonomy: string;
  name: string;
  slug: string;
  rezensionen?: Array<Pick<Rezension, "slug">>;
}

export interface Weiterleitung {
  from: string;
  rezension: Pick<Rezension, "slug" | "type"> | null;
}

// ─── Dynamic Zone Components ─────────────────

export interface BookDetails {
  __component: "details.book-details";
  id: number;
  isbn: string | null;
  pages: number | null;
  publisher: string | null;
  publishedDate: string | null;
}

export interface MovieDetails {
  __component: "details.movie-details";
  id: number;
  fsk: string | null;
  duration: number | null;
  director: string | null;
  releaseYear: number | null;
}

export interface GameDetails {
  __component: "details.game-details";
  id: number;
  platform: string | null;
  developer: string | null;
  publisher: string | null;
  releaseYear: number | null;
}

export interface MusicDetails {
  __component: "details.music-details";
  id: number;
  artist: string | null;
  label: string | null;
  tracks: number | null;
  releaseYear: number | null;
}

export interface EventDetails {
  __component: "details.event-details";
  id: number;
  location: string | null;
  eventDate: string | null;
  organizer: string | null;
}

export type DetailComponent =
  | BookDetails
  | MovieDetails
  | GameDetails
  | MusicDetails
  | EventDetails;

// ─── Strapi API Response Wrappers ────────────

export interface StrapiPagination {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
}

export interface StrapiResponse<T> {
  data: T[];
  meta: {
    pagination: StrapiPagination;
  };
}

export interface StrapiSingleResponse<T> {
  data: T;
  meta: Record<string, never>;
}

// ─── URL Slug Mapping ────────────────────────
// Derived from the centralized TYPE_META in constants.ts.
// Re-exported here for backwards-compatible imports.

import { TYPE_META, ALL_TYPES } from "./constants";

export const TYPE_SLUG_MAP: Record<string, RezensionType> = Object.fromEntries(
  ALL_TYPES.map((t) => [TYPE_META[t].slug, t])
) as Record<string, RezensionType>;

export const TYPE_REVERSE_MAP: Record<RezensionType, string> = Object.fromEntries(
  ALL_TYPES.map((t) => [t, TYPE_META[t].slug])
) as Record<RezensionType, string>;

export const TYPE_LABELS: Record<RezensionType, string> = Object.fromEntries(
  ALL_TYPES.map((t) => [t, TYPE_META[t].labelPlural])
) as Record<RezensionType, string>;

