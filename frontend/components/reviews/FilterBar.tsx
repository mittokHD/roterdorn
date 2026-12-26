"use client";

import Link from "@/components/i18n/Link";
import { useRouter, usePathname } from "next/navigation";
import { localizeHref, stripLocale } from "@/lib/i18n";
import { useDictionary, useLocale } from "@/components/i18n/LocaleProvider";

const SORT_OPTIONS = [
  { value: "publishedAt:desc", label: "newest" },
  { value: "publishedAt:asc", label: "oldest" },
] as const;

/** Shared button styling for active/inactive filter chip states. */
const chipClass = (isActive: boolean) =>
  `px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 border ${
    isActive
      ? "bg-brand-500 text-white border-brand-500"
      : "bg-surface-tertiary text-text-secondary border-border-subtle hover:border-border-hover hover:text-text-primary"
  }`;

interface FilterBarProps {
  genres: string[];
  genreLinks?: { label: string; href: string }[];
  genreLabel?: string;
  currentSort: string;
  currentGenre: string;
}

export default function FilterBar({
  genres,
  genreLinks,
  genreLabel,
  currentSort,
  currentGenre,
}: FilterBarProps) {
  const router = useRouter();
  const pathname = stripLocale(usePathname());
  const locale = useLocale();
  const d = useDictionary();

  const push = (sort: string, genre: string) => {
    const params = new URLSearchParams();
    if (sort && sort !== "publishedAt:desc") params.set("sort", sort);
    if (genre) params.set("genre", genre);
    const qs = params.toString();
    router.push(localizeHref(qs ? `${pathname}?${qs}` : pathname, locale));
  };

  const activeSort = currentSort || "publishedAt:desc";

  return (
    <div className="flex flex-col gap-4 mb-8">
      {/* Sort row */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-text-muted uppercase tracking-wide mr-1">{d.category.sorting}</span>
        {SORT_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => push(opt.value, currentGenre)}
            className={chipClass(activeSort === opt.value)}
          >
            {d.category[opt.label]}
          </button>
        ))}
      </div>

      {/* Genre row */}
      {genres.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-text-muted uppercase tracking-wide mr-1">{genreLabel ?? d.category.genreLabel}</span>
          {genreLinks ? (
            <>
              <Link href={pathname} className={chipClass(!currentGenre)}>
                {d.common.all}
              </Link>
              {genreLinks.map((link) => (
                <Link key={link.href} href={link.href} className={chipClass(false)}>
                  {link.label}
                </Link>
              ))}
            </>
          ) : (
            <>
              <button
                onClick={() => push(activeSort, "")}
                className={chipClass(!currentGenre)}
              >
                {d.common.all}
              </button>
              {genres.map((g) => (
                <button
                  key={g}
                  onClick={() => push(activeSort, currentGenre === g ? "" : g)}
                  className={chipClass(currentGenre === g)}
                >
                  {d.subcategories[g] ?? g}
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
