import { DEFAULT_LOCALE, getDictionary, type Locale } from "./i18n";

// ─── Pure Utility Functions ──────────────────
// Stateless helper functions used across the app.
// Import from "@/lib/utils" for formatting and text processing.

/**
 * Format an ISO date string for display in the page language.
 * @param isoDate - ISO 8601 date string (e.g. "2026-05-08T12:00:00Z")
 * @param options - Intl.DateTimeFormat options (defaults to "8. Mai 2026")
 */
export function formatDate(
  isoDate: string,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" },
  locale: Locale = DEFAULT_LOCALE
): string {
  return new Date(isoDate).toLocaleDateString(getDictionary(locale).dateLocale, options);
}

/**
 * Format a short date (e.g. "3. Apr. 2026").
 */
export function formatDateShort(isoDate: string, locale: Locale = DEFAULT_LOCALE): string {
  return formatDate(isoDate, { day: "numeric", month: "short", year: "numeric" }, locale);
}

/**
 * Strips HTML tags and calculates estimated reading time in minutes (200 wpm).
 */
export function readingTime(html: string): number {
  const text = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const words = text.split(" ").filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/**
 * Builds a Schema.org Review JSON-LD object for a Rezension.
 * Returns a JSON string ready to embed in a <script type="application/ld+json">.
 */
export function buildReviewJsonLd(params: {
  title: string;
  coverUrl?: string;
  rating: number | null;
  authorName: string;
  publishedAt: string;
}): string {
  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Review",
    itemReviewed: {
      "@type": "CreativeWork",
      name: params.title,
      image: params.coverUrl,
    },
    reviewRating: params.rating != null
      ? {
          "@type": "Rating",
          ratingValue: params.rating,
          bestRating: "10",
          worstRating: "1",
        }
      : undefined,
    author: {
      "@type": "Person",
      name: params.authorName,
    },
    publisher: {
      "@type": "Organization",
      name: "Roterdorn",
    },
    datePublished: params.publishedAt,
  });

  // Escape "<", otherwise a "</script>" in the title ends the script block.
  return json.replace(/</g, "\\u003c");
}

/** Short plain-text excerpt from CMS HTML (for crossposting). */
export function createExcerpt(html?: string | null): string {
  if (!html) return "";

  return html
    .replace(/\[caption[^\]]*\][\s\S]*?\[\/caption\]/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 220);
}
