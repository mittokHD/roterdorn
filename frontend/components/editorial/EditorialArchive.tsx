import Image from "next/image";
import Link from "@/components/i18n/Link";
import type { Metadata } from "next";
import EmptyState from "@/components/ui/EmptyState";
import { getBeitraege, getStrapiMediaUrl } from "@/lib/strapi";
import { EDITORIAL_SECTIONS, TYPE_META } from "@/lib/constants";
import type { Beitrag, EditorialSectionSlug } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { getDictionary, type Locale } from "@/lib/i18n";
import { localizedAlternates } from "@/lib/i18n/metadata";

export function generateEditorialArchiveMetadata(slug: EditorialSectionSlug, locale: Locale): Metadata {
  const section = getDictionary(locale).sections[slug];

  return {
    title: section.label,
    description: section.description,
    alternates: localizedAlternates(`/${slug}`, locale),
  };
}

export default async function EditorialArchive({
  section,
  locale,
}: {
  section: EditorialSectionSlug;
  locale: Locale;
}) {
  const d = getDictionary(locale);
  const sectionData = { ...EDITORIAL_SECTIONS[section], ...d.sections[section] };
  const entries = await getBeitraege(section);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-10">
        <div className="mb-3 flex items-center gap-3">
          <span className="text-4xl">{sectionData.icon}</span>
          <h1 className="text-3xl font-black text-text-primary sm:text-4xl">
            {sectionData.label}
          </h1>
        </div>
        <p className="max-w-2xl text-base text-text-secondary">
          {sectionData.description}
        </p>
      </header>

      {entries.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {entries.map((entry) => (
            <EditorialListItem key={entry.documentId} entry={entry} locale={locale} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={sectionData.icon}
          title={d.editorial.empty(sectionData.label)}
          description={d.editorial.emptyText}
        />
      )}
    </div>
  );
}

function EditorialListItem({ entry, locale }: { entry: Beitrag; locale: Locale }) {
  const d = getDictionary(locale);
  const { rezension } = entry;
  const typeMeta = TYPE_META[rezension?.type || entry.reviewType];
  const href = rezension ? `/${typeMeta.slug}/${rezension.slug}` : `/${entry.section}/${entry.slug}`;
  const coverUrl = rezension?.cover
    ? getStrapiMediaUrl(rezension.cover.formats?.small?.url || rezension.cover.url)
    : null;
  const publishedAt = entry.originalPublishedAt || entry.publishedAt;

  return (
    <Link
      href={href}
      className="group grid min-h-44 overflow-hidden rounded-lg border border-border-subtle bg-surface-secondary transition-colors hover:border-border-hover hover:bg-surface-tertiary sm:grid-cols-[112px_minmax(0,1fr)]"
      id={`${entry.section}-${entry.slug}`}
    >
      <div className="relative aspect-[3/4] bg-surface-tertiary sm:h-full sm:min-h-44 sm:aspect-auto">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={rezension?.cover?.alternativeText || entry.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, 112px"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-3xl text-text-muted">
            {typeMeta.icon}
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
          <span>{d.sections[entry.section].label}</span>
          {rezension && (
            <>
              <span>·</span>
              <span>{d.types[typeMeta.type].label}</span>
            </>
          )}
        </div>
        <h2 className="text-lg font-bold leading-snug text-text-primary transition-colors group-hover:text-text-accent">
          {entry.title}
        </h2>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm text-text-muted">
          {publishedAt && <span>{formatDate(publishedAt, undefined, locale)}</span>}
          {entry.editor && <span>{d.common.editor}: {entry.editor}</span>}
        </div>
        {entry.excerpt && (
          <p className="mt-4 line-clamp-3 text-sm leading-6 text-text-secondary">
            {entry.excerpt}
          </p>
        )}
      </div>
    </Link>
  );
}
