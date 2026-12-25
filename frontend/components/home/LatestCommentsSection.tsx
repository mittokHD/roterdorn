import Link from "@/components/i18n/Link";
import type { LatestKommentar } from "@/lib/types";
import { TYPE_META } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { getDictionary, type Locale } from "@/lib/i18n";

interface LatestCommentsSectionProps {
  comments: LatestKommentar[];
  locale: Locale;
}

export default function LatestCommentsSection({ comments, locale }: LatestCommentsSectionProps) {
  const d = getDictionary(locale).home;

  return (
    <section className="w-full px-4 pb-20 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-text-primary">{d.latestComments}</h2>
      </div>

      {comments.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 2xl:grid-cols-4">
          {comments.map((comment) => (
            <CommentCard key={comment.documentId || comment.id} comment={comment} locale={locale} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-border-subtle bg-surface-secondary p-6 text-sm text-text-muted">
          {d.noComments}
        </div>
      )}
    </section>
  );
}

function CommentCard({ comment, locale }: { comment: LatestKommentar; locale: Locale }) {
  const review = comment.rezension;
  const reviewMeta = review ? TYPE_META[review.type] : null;
  const href = review && reviewMeta ? `/${reviewMeta.slug}/${review.slug}#kommentare` : null;

  const content = (
    <article className="h-full rounded-lg border border-border-subtle bg-surface-secondary p-5 transition-colors hover:border-border-hover hover:bg-surface-tertiary">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-text-muted">
        <span className="font-semibold text-text-secondary">{comment.name}</span>
        {comment.createdAt && <span>· {formatDate(comment.createdAt, undefined, locale)}</span>}
      </div>
      <p className="line-clamp-4 text-sm leading-6 text-text-secondary">
        {comment.text}
      </p>
      {review && (
        <p className="mt-4 text-xs font-medium uppercase tracking-wide text-text-accent">
          {getDictionary(locale).home.commentOn(review.title)}
        </p>
      )}
    </article>
  );

  return href ? (
    <Link href={href} className="block h-full">
      {content}
    </Link>
  ) : (
    content
  );
}
