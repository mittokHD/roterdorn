import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import Link from "@/components/i18n/Link";
import type { Metadata } from "next";
import { getRezensionBySlug, getStrapiMediaUrl } from "@/lib/strapi";
import { renderReviewHtml } from "@/lib/review-html";
import { TYPE_SLUG_MAP } from "@/lib/types";
import { TAXONOMIES, TYPE_META } from "@/lib/constants";
import { formatDate, readingTime, buildReviewJsonLd } from "@/lib/utils";
import { SITE_URL } from "@/lib/config";
import { getDictionary, localizeHref, toLocale } from "@/lib/i18n";
import { localizedAlternates } from "@/lib/i18n/metadata";
import AdminEditLink from "@/components/admin/AdminEditLink";
import RatingBadge from "@/components/ui/RatingBadge";
import TypeBadge from "@/components/ui/TypeBadge";
import DetailSection from "@/components/reviews/DetailSection";
import AffiliateLinksBox from "@/components/reviews/AffiliateLinksBox";
import CommentSection from "@/components/comments/CommentSection";
import SimilarReviews from "@/components/reviews/SimilarReviews";
import TaxonomyPage, { generateTaxonomyMetadata } from "@/components/taxonomy/TaxonomyPage";

interface PageProps {
  params: Promise<{ lang: string; type: string; slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, type, slug } = await params;
  const locale = toLocale(lang);
  if (TAXONOMIES.has(type)) return generateTaxonomyMetadata(type, slug, locale);

  try {
    const rezension = await getRezensionBySlug(slug);
    if (!rezension) return {};

    const description = getDictionary(locale).review.description(rezension.title, rezension.rating);
    const typeSlug = TYPE_META[rezension.type].slug;

    return {
      title: rezension.title,
      description,
      alternates: localizedAlternates(`/${typeSlug}/${rezension.slug}`, locale, { germanContent: true }),
      openGraph: {
        title: rezension.title,
        description,
        type: "article",
        url: `${SITE_URL}/${typeSlug}/${rezension.slug}`,
        images: rezension.cover
          ? [{ url: getStrapiMediaUrl(rezension.cover.url) }]
          : [],
      },
    };
  } catch {
    return {};
  }
}

export default async function RezensionPage({ params }: PageProps) {
  const { lang, type, slug } = await params;
  const locale = toLocale(lang);
  const d = getDictionary(locale);

  if (TAXONOMIES.has(type)) return <TaxonomyPage taxonomy={type} term={slug} locale={locale} />;

  // Validate type
  if (!TYPE_SLUG_MAP[type]) notFound();

  // Do not catch errors: a CMS outage must not appear as "404".
  const rezension = await getRezensionBySlug(slug);

  if (!rezension) {
    notFound();
  }

  const expectedTypeSlug = TYPE_META[rezension.type].slug;
  if (type !== expectedTypeSlug) {
    redirect(localizeHref(`/${expectedTypeSlug}/${slug}`, locale));
  }

  const coverUrl = getStrapiMediaUrl(rezension.cover?.url);
  const publishedAt = rezension.originalPublishedAt || rezension.publishedAt || rezension.updatedAt || rezension.createdAt;
  const publishDate = formatDate(publishedAt, undefined, locale);
  const editorName = rezension.autor?.name;
  const meta = TYPE_META[rezension.type];

  return (
    <article className="animate-fade-in-up">
      {/* ─── Hero / Cover ────────────────── */}
      <div className="relative h-[40vh] sm:h-[50vh] overflow-hidden">
        {rezension.cover ? (
          <Image
            src={coverUrl}
            alt={rezension.cover.alternativeText || rezension.title}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
        ) : (
          <div
            className="absolute inset-0 bg-surface-tertiary"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-[rgba(10,10,15,0.6)] to-[rgba(10,10,15,0.3)]"
        />
      </div>

      {/* ─── Content ─────────────────────── */}
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 -mt-32 relative z-10 pb-20">
        {/* Meta bar */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <TypeBadge type={rezension.type} locale={locale} />
          {rezension.rating != null && <RatingBadge rating={rezension.rating} size="lg" locale={locale} />}
          <span className="text-sm text-text-muted">{publishDate}</span>
          {rezension.content && (
            <span className="text-sm text-text-muted">
              · {d.common.readingTime(readingTime(rezension.content))}
            </span>
          )}
          {editorName && (
            <span className="text-sm text-text-muted">
              · {d.common.editor}: {editorName}
            </span>
          )}
          <AdminEditLink documentId={rezension.documentId} />
        </div>

        {/* Title */}
        <h1
          className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight mb-4 text-text-primary"
        >
          {rezension.title}
        </h1>

        {/* Author */}
        {rezension.autor && (
          <div className="flex items-center gap-3 mb-8">
            {rezension.autor.avatar && (
              <Image
                src={getStrapiMediaUrl(rezension.autor.avatar.url)}
                alt={rezension.autor.name}
                width={40}
                height={40}
                className="rounded-full object-cover border-2 border-border-subtle"
              />
            )}
            <div>
              <p
                className="text-sm font-medium text-text-primary"
              >
                {rezension.autor.name}
              </p>
              <p className="text-xs text-text-muted">
                {d.review.author}
              </p>
            </div>
          </div>
        )}

        {/* Genres */}
        {rezension.genres && rezension.genres.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {rezension.genres.map((genre) => (
              <span
                key={genre.id}
                className="text-xs px-3 py-1 rounded-full font-medium bg-surface-tertiary text-text-secondary border border-border-subtle"
              >
                {genre.name}
              </span>
            ))}
          </div>
        )}

        {/* Details (Dynamic Zone) */}
        {Boolean(rezension.details?.length || rezension.extraDetails?.length) && (
          <div className="mb-10">
            <DetailSection
              details={rezension.details || []}
              type={rezension.type}
              rows={rezension.extraDetails || []}
              coverUrl={rezension.cover ? coverUrl : undefined}
              coverAlt={rezension.cover?.alternativeText || rezension.title}
              locale={locale}
            />
          </div>
        )}

        <AffiliateLinksBox links={rezension.affiliateLinks || []} locale={locale} />

        {/* Rich Text Content */}
        <div
          lang="de"
          className="prose-custom mb-16"
          dangerouslySetInnerHTML={{ __html: renderReviewHtml(rezension.content || "") }}
        />

        {/* Divider */}
        <hr
          className="mb-12 border-border-subtle"
        />

        {/* Comments */}
        <CommentSection
          rezensionId={rezension.documentId}
          kommentare={rezension.kommentare || []}
          locale={locale}
        />

        {/* Similar Reviews */}
        <SimilarReviews type={rezension.type} currentSlug={rezension.slug} locale={locale} />

        {/* Back link */}
        <div className="mt-12">
          <Link
            href={`/${meta.slug}`}
            className="inline-flex items-center gap-2 text-sm font-medium transition-colors duration-200 text-text-accent"
          >
            ← {d.common.backTo(d.types[rezension.type].plural)}
          </Link>
        </div>
      </div>

      {/* JSON-LD Schema.org Review Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: buildReviewJsonLd({
            title: rezension.title,
            coverUrl: rezension.cover ? new URL(coverUrl, SITE_URL).href : undefined,
            rating: rezension.rating,
            authorName: editorName || "Roterdorn",
            publishedAt,
          }),
        }}
      />
    </article>
  );
}
