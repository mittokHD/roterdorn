import type { Metadata } from "next";
import StaticContentPage from "@/components/layout/StaticContentPage";
import { getDictionary, toLocale } from "@/lib/i18n";
import { localizedAlternates } from "@/lib/i18n/metadata";
import { STATIC_PAGE_CONTENT } from "@/lib/static-page-content";

export async function generateMetadata({ params }: PageProps<"/[lang]/datenschutz">): Promise<Metadata> {
  const locale = toLocale((await params).lang);
  const { title, description } = getDictionary(locale).pages.privacy;

  return {
    title,
    description,
    alternates: localizedAlternates("/datenschutz", locale, { germanContent: true }),
  };
}

export default async function DatenschutzPage({ params }: PageProps<"/[lang]/datenschutz">) {
  const { pages } = getDictionary(toLocale((await params).lang));

  return (
    <StaticContentPage
      title={pages.privacy.title}
      intro={pages.privacy.intro}
      notice={pages.germanOnly}
      contentHtml={STATIC_PAGE_CONTENT.datenschutz}
    />
  );
}
