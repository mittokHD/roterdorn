import Link from "@/components/i18n/Link";
import type { Rezension } from "@/lib/types";
import ReviewCard from "@/components/reviews/ReviewCard";
import EmptyState from "@/components/ui/EmptyState";
import { getDictionary, type Locale } from "@/lib/i18n";

interface LatestReviewsSectionProps {
  /** Array of the latest reviews to display */
  rezensionen: Rezension[];
  locale: Locale;
}

/**
 * LatestReviewsSection Component
 * 
 * Displays the latest published reviews in a grid layout.
 * Shows an empty state component if no reviews are available.
 * 
 * @param props - Component properties.
 */
export default function LatestReviewsSection({ rezensionen, locale }: LatestReviewsSectionProps) {
  const d = getDictionary(locale).home;
  const hasData = rezensionen.length > 0;

  return (
    <section className="w-full px-4 pb-20 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-text-primary">{d.latestReviews}</h2>
        {hasData && (
          <Link
            href="/suche"
            className="text-sm font-medium transition-colors duration-200 text-text-accent"
          >
            {d.showAll}
          </Link>
        )}
      </div>

      {hasData ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 stagger-children">
          {rezensionen.map((rezension) => (
            <ReviewCard key={rezension.id} rezension={rezension} locale={locale} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon="🌱"
          title={d.noReviewsTitle}
          description={d.noReviewsText}
        />
      )}
    </section>
  );
}
