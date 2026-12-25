import Link from "@/components/i18n/Link";
import { SearchIcon } from "@/components/ui/Icons";
import { getDictionary, type Locale } from "@/lib/i18n";

/**
 * HeroSection Component
 * 
 * Displays the main introduction, heading, and call to action on the home page.
 * It uses a subtle animated background glow for better visual hierarchy.
 */
export default function HeroSection({ locale }: { locale: Locale }) {
  const d = getDictionary(locale).home;

  return (
    <section className="relative overflow-hidden">
      <div className="relative z-10 w-full px-4 pt-20 pb-16 text-center sm:px-6 lg:px-8">
        <div className="animate-fade-in-up">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight mb-6">
            <span className="text-text-primary">{d.heroBefore} </span>
            <span className="bg-gradient-to-br from-brand-400 to-brand-600 bg-clip-text text-transparent">
              {d.heroHighlight}
            </span>
            <span className="text-text-primary"> {d.heroAfter}</span>
          </h1>

          <p className="text-lg sm:text-xl max-w-2xl mx-auto mb-10 text-text-secondary">
            {d.heroText}
          </p>

          <Link
            href="/suche"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 bg-brand-500 text-white shadow-brand"
            id="hero-cta"
          >
            <SearchIcon />
            {d.heroCta}
          </Link>
        </div>
      </div>
    </section>
  );
}
