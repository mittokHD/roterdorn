import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { TAXONOMY_LABELS, TYPE_META } from "@/lib/constants";
import { getBegriff, getRezensionenByBegriff, getStrapiMediaUrl } from "@/lib/strapi";
import type { Begriff, Rezension } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { SITE_URL } from "@/lib/config";

export async function generateTaxonomyMetadata(taxonomy: string, term: string): Promise<Metadata> {
  const begriff = await getBegriff(`${taxonomy}/${term}`);
  if (!begriff) return {};

  return {
    title: `${begriff.name} — ${TAXONOMY_LABELS[taxonomy]}`,
    description: `Rezensionen zu ${begriff.name} auf roterdorn.`,
    alternates: {
      canonical: `${SITE_URL}/${begriff.key}`,
    },
  };
}

export default async function TaxonomyPage({ taxonomy, term }: { taxonomy: string; term: string }) {
  const begriff = await getBegriff(`${taxonomy}/${term}`);
  if (!begriff) notFound();

  const reviews = await getRezensionenByBegriff(begriff.key);
  const taxonomyLabel = TAXONOMY_LABELS[taxonomy];

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-text-muted">
        <Link href="/" className="transition-colors hover:text-text-accent">
          Startseite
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
          {reviews.length === 1
            ? "1 rezensiertes Werk"
            : `${reviews.length} rezensierte Werke`}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {reviews.map((rezension) => (
          <ReviewListItem key={rezension.documentId} begriff={begriff} rezension={rezension} />
        ))}
      </div>
    </main>
  );
}

function ReviewListItem({ begriff, rezension }: { begriff: Begriff; rezension: Rezension }) {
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
          <span>{meta.label}</span>
        </div>
        <h2 className="text-lg font-bold leading-snug text-text-primary transition-colors group-hover:text-text-accent">
          {rezension.title}
        </h2>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm text-text-muted">
          {publishedAt && <span>{formatDate(publishedAt)}</span>}
          {rezension.autor && <span>Redakteur: {rezension.autor.name}</span>}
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
