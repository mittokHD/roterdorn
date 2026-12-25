import type { Metadata } from "next";
import StaticContentPage from "@/components/layout/StaticContentPage";
import { getDictionary, toLocale } from "@/lib/i18n";
import { localizedAlternates } from "@/lib/i18n/metadata";
import { STATIC_PAGE_CONTENT } from "@/lib/static-page-content";

export async function generateMetadata({ params }: PageProps<"/[lang]/impressum">): Promise<Metadata> {
  const locale = toLocale((await params).lang);
  const { title, description } = getDictionary(locale).pages.imprint;

  return {
    title,
    description,
    alternates: localizedAlternates("/impressum", locale, { germanContent: true }),
  };
}

export default async function ImpressumPage({ params }: PageProps<"/[lang]/impressum">) {
  const { pages } = getDictionary(toLocale((await params).lang));

  return (
    <StaticContentPage
      title={pages.imprint.title}
      intro={pages.imprint.intro}
      notice={pages.germanOnly}
      contentHtml={STATIC_PAGE_CONTENT.impressum}
    />
  );
}
