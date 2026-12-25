import Link from "@/components/i18n/Link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { getBeitrag } from "@/lib/strapi";
import { TYPE_META } from "@/lib/constants";
import type { EditorialSectionSlug } from "@/lib/types";
import { renderReviewHtml } from "@/lib/review-html";
import { formatDate, readingTime } from "@/lib/utils";
import { getDictionary, localizeHref, type Locale } from "@/lib/i18n";
import { localizedAlternates } from "@/lib/i18n/metadata";

interface EditorialDetailProps {
  section: EditorialSectionSlug;
  slug: string;
  locale: Locale;
}

export async function generateEditorialDetailMetadata(
  section: EditorialSectionSlug,
  slug: string,
  locale: Locale,
): Promise<Metadata> {
  const entry = await getBeitrag(section, slug);
  if (!entry) return {};

  const description = entry.excerpt || getDictionary(locale).editorial.onSite(entry.title);

  return {
    title: entry.title,
    description,
    alternates: localizedAlternates(`/${entry.section}/${entry.slug}`, locale, { germanContent: true }),
    openGraph: {
      title: entry.title,
      description,
      type: "article",
    },
  };
}

export default async function EditorialDetail({ section, slug, locale }: EditorialDetailProps) {
  const entry = await getBeitrag(section, slug);
  if (!entry) notFound();

  if (entry.rezension) {
    redirect(localizeHref(`/${TYPE_META[entry.rezension.type].slug}/${entry.rezension.slug}`, locale));
  }

  const d = getDictionary(locale);
  const sectionData = d.sections[entry.section];
  const publishedAt = entry.originalPublishedAt || entry.publishedAt;

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-text-muted">
        <Link href="/" className="transition-colors hover:text-text-accent">
          {d.common.home}
        </Link>
        <span>›</span>
        <Link href={`/${entry.section}`} className="transition-colors hover:text-text-accent">
          {sectionData.label}
        </Link>
      </nav>

      <header className="mb-10">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-accent">
          {sectionData.singular}
        </p>
        <h1 className="text-3xl font-black leading-tight text-text-primary sm:text-5xl">
          {entry.title}
        </h1>
        <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-sm text-text-muted">
          {publishedAt && <span>{formatDate(publishedAt, undefined, locale)}</span>}
          {entry.content && <span>· {d.common.readingTime(readingTime(entry.content))}</span>}
          {entry.editor && <span>· {d.common.editor}: {entry.editor}</span>}
        </div>
      </header>

      <div
        lang="de"
        className="prose-custom mb-12"
        dangerouslySetInnerHTML={{ __html: renderReviewHtml(entry.content || "") }}
      />

      <Link
        href={`/${entry.section}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-text-accent transition-colors"
      >
        ← {d.common.backTo(sectionData.label)}
      </Link>
    </article>
  );
}
