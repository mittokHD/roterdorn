import Link from "@/components/i18n/Link";
import { CATEGORY_TYPES, TYPE_META, TYPE_SUBCATEGORIES } from "@/lib/constants";
import { getDictionary, type Locale } from "@/lib/i18n";

/**
 * CategoriesSection Component
 * 
 * Displays a grid of available review categories allowing users to navigate directly to them.
 * Loops through predefined constants to dynamically render the grid.
 */
export default function CategoriesSection({ locale }: { locale: Locale }) {
  const d = getDictionary(locale);

  return (
    <section className="w-full px-4 pb-16 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {CATEGORY_TYPES.map((t) => {
          const meta = TYPE_META[t];
          const categories =
            TYPE_SUBCATEGORIES[t]?.map((name) => d.subcategories[name] ?? name).join(", ") ||
            d.types[t].description;

          return (
            <Link
              key={t}
              href={`/${meta.slug}`}
              className="glass-card flex min-h-32 flex-col items-center justify-center p-4 text-center group"
              id={`category-${meta.slug}`}
            >
              <div className="text-3xl mb-2">{meta.icon}</div>
              <h3 className="text-sm font-semibold mb-1 transition-colors duration-200 group-hover:text-[var(--text-accent)] text-text-primary">
                {d.types[t].plural}
              </h3>
              <p className="text-[11px] leading-relaxed text-text-muted">{categories}</p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
