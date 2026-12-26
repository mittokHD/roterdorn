interface StaticContentPageProps {
  title: string;
  intro: string;
  contentHtml: string;
  /** Shown above the content, e.g. that the text is only available in German. */
  notice?: string;
}

const SOCIAL_LABELS: Record<string, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  twitter: "Twitter",
  googleplus: "Google+",
  web: "Website",
};

function enhanceSocialLinks(html: string) {
  return Object.entries(SOCIAL_LABELS).reduce((content, [className, label]) => (
    content.replaceAll(
      `class="${className}"`,
      `class="${className}" aria-label="${label}" title="${label}"`,
    )
  ), html);
}

export default function StaticContentPage({ title, intro, contentHtml, notice }: StaticContentPageProps) {
  const enhancedContentHtml = enhanceSocialLinks(contentHtml);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-8">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-accent">
          roterdorn
        </p>
        <h1 className="text-3xl font-black text-text-primary sm:text-4xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-text-secondary">{intro}</p>
      </header>

      {notice && <p className="mb-4 text-sm text-text-muted">{notice}</p>}

      <article
        lang="de"
        className="prose-custom static-page-content glass-card p-6 sm:p-8"
        dangerouslySetInnerHTML={{ __html: enhancedContentHtml }}
      />
    </div>
  );
}
