import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getRezensionenByType } from "@/lib/strapi";
import { TYPE_SLUG_MAP } from "@/lib/types";
import { TYPE_META, TYPE_SUBCATEGORIES } from "@/lib/constants";
import { getDictionary, toLocale } from "@/lib/i18n";
import { localizedAlternates } from "@/lib/i18n/metadata";
import type { Rezension } from "@/lib/types";
import ReviewCard from "@/components/reviews/ReviewCard";
import EmptyState from "@/components/ui/EmptyState";
import FilterBar from "@/components/reviews/FilterBar";
import MusicTaxonomyDirectory, {
  getMusicTaxonomySlug,
} from "@/components/music/MusicTaxonomyDirectory";

interface PageProps {
  params: Promise<{ lang: string; type: string }>;
  searchParams: Promise<{ sort?: string; genre?: string; liste?: string; buchstabe?: string }>;
}

export async function generateStaticParams() {
  return Object.keys(TYPE_SLUG_MAP).map((type) => ({ type }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, type } = await params;
  const rezensionType = TYPE_SLUG_MAP[type];
  if (!rezensionType) return {};

  const locale = toLocale(lang);
  const d = getDictionary(locale);
  const { plural } = d.types[rezensionType];

  return {
    title: d.category.metaTitle(plural),
    description: d.category.metaDescription(plural),
    alternates: localizedAlternates(`/${TYPE_META[rezensionType].slug}`, locale),
  };
}

export default async function TypePage({ params, searchParams }: PageProps) {
  const { lang, type } = await params;
  const locale = toLocale(lang);
  const d = getDictionary(locale);
  // A parameter can occur several times in the URL and then arrives as an array.
  const query = await searchParams;
  const [sort, genre, liste, buchstabe] = (["sort", "genre", "liste", "buchstabe"] as const).map(
    (key) => [query[key]].flat()[0],
  );

  const rezensionType = TYPE_SLUG_MAP[type];
  if (!rezensionType) notFound();

  const meta = TYPE_META[rezensionType];
  const { plural } = d.types[rezensionType];
  const musicTaxonomy = rezensionType === "Musik" ? getMusicTaxonomySlug(liste) : null;
  const musicTaxonomyLinks = rezensionType === "Musik"
    ? (TYPE_SUBCATEGORIES.Musik || []).map((label) => ({
        label: d.subcategories[label] ?? label,
        href: `/musik?liste=${encodeURIComponent(label.toLowerCase())}`,
      }))
    : undefined;

  if (musicTaxonomy) {
    return (
      <MusicTaxonomyDirectory
        taxonomy={musicTaxonomy}
        currentLetter={buchstabe}
        locale={locale}
      />
    );
  }

  let rezensionen: Rezension[] = [];
  const allGenres = TYPE_SUBCATEGORIES[rezensionType] || [];

  try {
    rezensionen = await getRezensionenByType(rezensionType, { sort, genre });
  } catch {
    rezensionen = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      {/* Page Header */}
      <div className="mb-8 animate-fade-in-up">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-4xl">{meta.icon}</span>
          <h1 className="text-3xl sm:text-4xl font-black text-text-primary">
            {plural}
          </h1>
        </div>
        <p className="text-base max-w-2xl text-text-secondary">
          {d.category.intro}{" "}
          <strong className="text-text-accent">{plural}</strong>.
        </p>
      </div>

      {/* Filter Bar */}
      <FilterBar
        genres={allGenres}
        genreLinks={musicTaxonomyLinks}
        genreLabel={rezensionType === "Musik" ? d.category.categoryLabel : d.category.genreLabel}
        currentSort={sort || "publishedAt:desc"}
        currentGenre={genre || ""}
      />

      {/* Reviews Grid */}
      {rezensionen.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger-children">
          {rezensionen.map((rezension) => (
            <ReviewCard key={rezension.id} rezension={rezension} locale={locale} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={meta.icon}
          title={
            genre
              ? d.category.emptyGenre(plural, d.subcategories[genre] ?? genre)
              : d.category.empty(plural)
          }
          description={genre ? d.category.emptyGenreText : d.category.emptyText}
        />
      )}
    </div>
  );
}
