// Languages of the website. German has no URL prefix, English lives under /en.
export const LOCALES = ["de", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "de";

/** Request header with which client code tells API routes the page language. */
export const LOCALE_HEADER = "x-locale";

export function hasLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function toLocale(value: string | null | undefined): Locale {
  return value && hasLocale(value) ? value : DEFAULT_LOCALE;
}

export function localeFromRequest(request: Request): Locale {
  return toLocale(request.headers.get(LOCALE_HEADER));
}

// The admin area is German only; API and uploads have no language.
const UNLOCALIZED = /^\/(admin|api|uploads)(?=[/?#]|$)/;

/** Adds the language prefix to an internal path. External URLs stay unchanged. */
export function localizeHref(href: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE || !href.startsWith("/") || href.startsWith("//")) return href;
  if (UNLOCALIZED.test(href)) return href;

  const rest = href === "/" || /^\/[?#]/.test(href) ? href.slice(1) : href;
  return `/${locale}${rest}`;
}

/**
 * Removes the language prefix. usePathname() returns the internal path (/de/...)
 * while prerendering and the browser path on the client; this makes both equal.
 */
export function stripLocale(pathname: string): string {
  return pathname.replace(/^\/(de|en)(?=\/|$)/, "") || "/";
}
