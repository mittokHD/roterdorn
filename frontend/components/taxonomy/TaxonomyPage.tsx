import Link from "@/components/i18n/Link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { TYPE_META } from "@/lib/constants";
import { getBegriff, getRezensionenByBegriff, getStrapiMediaUrl } from "@/lib/strapi";
import type { Begriff, Rezension } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { getDictionary, type Locale } from "@/lib/i18n";
import { localizedAlternates } from "@/lib/i18n/metadata";

export async function generateTaxonomyMetadata(
  taxonomy: string,
  term: string,
  locale: Locale,
): Promise<Metadata> {
  const d = getDictionary(locale);
  const begriff = await getBegriff(`${taxonomy}/${term}`);
  if (!begriff) return {};

  return {
    title: `${begriff.name} — ${d.taxonomyLabels[taxonomy]}`,
    description: d.taxonomy.metaDescription(begriff.name),
    alternates: localizedAlternates(`/${begriff.key}`, locale),
  };
}

export default async function TaxonomyPage({
  taxonomy,
  term,
  locale,
}: {
  taxonomy: string;
  term: string;
  locale: Locale;
}) {
  const d = getDictionary(locale);
  const begriff = await getBegriff(`${taxonomy}/${term}`);
  if (!begriff) notFound();

  const reviews = await getRezensionenByBegriff(begriff.key);
  const taxonomyLabel = d.taxonomyLabels[taxonomy];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-text-muted">
        <Link href="/" className="transition-colors hover:text-text-accent">
          {d.common.home}
        </Link>
        <span>›</span>
        <span>{taxonomyLabel}</span>
        <span>›</span>
        <span className="text-text-primary">{begriff.name}</span>
      </nav>

      <header className="mb-10">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-accent">
          {taxonomyLabel}
        </p>
        <h1 className="text-3xl font-black text-text-primary sm:text-4xl">
          {begriff.name}
        </h1>
        <p className="mt-4 text-base text-text-secondary">
          {d.taxonomy.count(reviews.length)}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {reviews.map((rezension) => (
          <ReviewListItem
            key={rezension.documentId}
            begriff={begriff}
            rezension={rezension}
            locale={locale}
          />
        ))}
      </div>
    </div>
  );
}

function ReviewListItem({
  begriff,
  rezension,
  locale,
}: {
  begriff: Begriff;
  rezension: Rezension;
  locale: Locale;
}) {
  const d = getDictionary(locale);
  const meta = TYPE_META[rezension.type];
  const coverUrl = rezension.cover
    ? getStrapiMediaUrl(rezension.cover.formats?.small?.url || rezension.cover.url)
    : null;
  const excerpt = createExcerpt(rezension.content);
  const publishedAt = rezension.originalPublishedAt || rezension.publishedAt;

  return (
    <Link
      href={`/${meta.slug}/${rezension.slug}`}
      className="group grid min-h-44 overflow-hidden rounded-lg border border-border-subtle bg-surface-secondary transition-colors hover:border-border-hover hover:bg-surface-tertiary sm:grid-cols-[112px_minmax(0,1fr)]"
      id={`${begriff.taxonomy}-${begriff.slug}-${rezension.slug}`}
    >
      <div className="relative aspect-[3/4] bg-surface-tertiary sm:h-full sm:min-h-44 sm:aspect-auto">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={rezension.cover?.alternativeText || rezension.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, 112px"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-3xl text-text-muted">
            {meta.icon}
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
          <span>{meta.icon}</span>
          <span>{d.types[rezension.type].label}</span>
        </div>
        <h2 className="text-lg font-bold leading-snug text-text-primary transition-colors group-hover:text-text-accent">
          {rezension.title}
        </h2>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm text-text-muted">
          {publishedAt && <span>{formatDate(publishedAt, undefined, locale)}</span>}
          {rezension.autor && <span>{d.common.editor}: {rezension.autor.name}</span>}
        </div>
        {excerpt && (
          <p className="mt-4 line-clamp-3 text-sm leading-6 text-text-secondary">
            {excerpt}
          </p>
        )}
      </div>
    </Link>
  );
}

function createExcerpt(html?: string | null) {
  if (!html) return "";

  const text = html
    .replace(/\[caption[^\]]*\][\s\S]*?\[\/caption\]/gi, " ")
    .replace(/https?:\/\/(?:www\.)?(?:youtube\.com|youtu\.be)[^\s<]*/gi, " ")
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script\s*>/gi, " ")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style\s*>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#(\d+);/g, (_match, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_match, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

  if (text.length <= 180) return text;

  const shortened = text.slice(0, 180);
  const lastSpace = shortened.lastIndexOf(" ");

  return `${shortened.slice(0, lastSpace > 120 ? lastSpace : 180).trimEnd()}...`;
}
