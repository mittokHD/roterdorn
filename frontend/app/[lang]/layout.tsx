import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import { getDictionary, hasLocale, LOCALES, toLocale } from "@/lib/i18n";
import "../globals.css";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { meta } = getDictionary(toLocale((await params).lang));

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://roterdorn.de"),
    title: {
      default: meta.siteTitle,
      template: "%s — roterdorn",
    },
    description: meta.description,
    keywords: meta.keywords,
    openGraph: {
      type: "website",
      locale: meta.ogLocale,
      siteName: "roterdorn",
      title: meta.siteTitle,
      description: meta.description,
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <html lang={lang} className="h-full" suppressHydrationWarning>
      <body className="min-h-full flex flex-col font-sans antialiased">
        <LocaleProvider locale={lang}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
