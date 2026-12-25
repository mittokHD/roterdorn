"use client";

import { usePathname } from "next/navigation";
import { localizeHref, stripLocale, type Locale } from "@/lib/i18n";
import { useLocale } from "./LocaleProvider";

const NAMES: Record<Locale, string> = { de: "Deutsch", en: "English" };

/** Link to the same page in the other language. Loads the page anew, so <html lang> matches. */
export default function LanguageSwitcher() {
  const locale = useLocale();
  const other: Locale = locale === "de" ? "en" : "de";
  const path = stripLocale(usePathname());

  // The admin area only exists in German.
  if (path.startsWith("/admin")) return null;

  return (
    <a
      href={localizeHref(path, other)}
      hrefLang={other}
      lang={other}
      aria-label={NAMES[other]}
      title={NAMES[other]}
      // Keep filters and search terms; they are only known in the browser.
      onClick={(event) => {
        event.currentTarget.search = window.location.search;
      }}
      className="rounded-lg border border-border-subtle bg-surface-tertiary px-3 py-2 text-sm font-semibold uppercase text-text-secondary transition-colors hover:border-border-hover hover:text-text-primary"
      id="language-switcher"
    >
      {other}
    </a>
  );
}
