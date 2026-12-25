import type { Metadata } from "next";
import { SITE_URL } from "@/lib/config";
import { localizeHref, type Locale } from "./config";

/**
 * Canonical URL and hreflang links of a page. Pages whose main content only
 * exists in German (reviews, articles, legal texts) point to the German URL.
 */
export function localizedAlternates(
  path: string,
  locale: Locale,
  { germanContent = false }: { germanContent?: boolean } = {},
): NonNullable<Metadata["alternates"]> {
  const de = `${SITE_URL}${path}`;
  if (germanContent) return { canonical: de };

  const en = `${SITE_URL}${localizeHref(path, "en")}`;
  return {
    canonical: locale === "en" ? en : de,
    languages: { de, en, "x-default": de },
  };
}
