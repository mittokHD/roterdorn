import type { Metadata } from "next";
import StaticContentPage from "@/components/layout/StaticContentPage";
import { getDictionary, toLocale } from "@/lib/i18n";
import { localizedAlternates } from "@/lib/i18n/metadata";
import { STATIC_PAGE_CONTENT } from "@/lib/static-page-content";

export async function generateMetadata({ params }: PageProps<"/[lang]/ueber-uns">): Promise<Metadata> {
  const locale = toLocale((await params).lang);
  const { title, description } = getDictionary(locale).pages.about;

  return {
    title,
    description,
    alternates: localizedAlternates("/ueber-uns", locale, { germanContent: true }),
  };
}

export default async function UeberUnsPage({ params }: PageProps<"/[lang]/ueber-uns">) {
  const { pages } = getDictionary(toLocale((await params).lang));

  return (
    <StaticContentPage
      title={pages.about.title}
      intro={pages.about.intro}
      notice={pages.germanOnly}
      contentHtml={STATIC_PAGE_CONTENT.ueberUns}
    />
  );
}
