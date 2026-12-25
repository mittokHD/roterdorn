import Image from "next/image";
import Link from "@/components/i18n/Link";
import type {
  DetailComponent,
  BookDetails,
  MovieDetails,
  GameDetails,
  MusicDetails,
  EventDetails,
  RezensionType,
  DetailRow as DetailRowData,
} from "@/lib/types";
import { TYPE_META } from "@/lib/constants";
import { getDictionary, type Dictionary, type Locale } from "@/lib/i18n";

interface DetailSectionProps {
  details: DetailComponent[];
  type: RezensionType;
  /** Freely labelled rows; they take precedence over the component details. */
  rows?: DetailRowData[];
  coverUrl?: string;
  coverAlt?: string;
  locale: Locale;
}

// Lookup map instead of switch statement.
// Adding a new detail type = add one entry here, nothing else changes.
const DETAIL_RENDERERS: Record<string, (d: DetailComponent, t: Dictionary) => React.ReactNode> = {
  "details.book-details": (d, t) => {
    const { id, isbn, pages, publisher, publishedDate } = d as BookDetails;
    if (![isbn, pages, publisher, publishedDate].some(Boolean)) return null;

    return (
      <DetailCard key={id} title={t.details.title("Buch")} icon="📖">
        <DetailRow label="ISBN" value={isbn} />
        <DetailRow label={t.details.pages} value={pages?.toString()} />
        <DetailRow label={t.details.publisherHouse} value={publisher} />
        <DetailRow
          label={t.details.published}
          value={publishedDate ? new Date(publishedDate).toLocaleDateString(t.dateLocale) : null}
        />
      </DetailCard>
    );
  },

  "details.movie-details": (d, t) => {
    const { id, fsk, duration, director, releaseYear } = d as MovieDetails;
    if (![fsk, duration, director, releaseYear].some(Boolean)) return null;

    return (
      <DetailCard key={id} title={t.details.title("Film")} icon="🎬">
        <DetailRow label={t.details.ageRating} value={fsk ? `FSK ${fsk}` : null} />
        <DetailRow label={t.details.duration} value={duration ? t.details.minutes(duration) : null} />
        <DetailRow label={t.details.director} value={director} />
        <DetailRow label={t.details.year} value={releaseYear?.toString()} />
      </DetailCard>
    );
  },

  "details.game-details": (d, t) => {
    const { id, platform, developer, publisher, releaseYear } = d as GameDetails;
    if (![platform, developer, publisher, releaseYear].some(Boolean)) return null;

    return (
      <DetailCard key={id} title={t.details.title("Spiel")} icon="🎮">
        <DetailRow label={t.details.platform} value={platform} />
        <DetailRow label={t.details.developer} value={developer} />
        <DetailRow label={t.details.publisher} value={publisher} />
        <DetailRow label={t.details.year} value={releaseYear?.toString()} />
      </DetailCard>
    );
  },

  "details.music-details": (d, t) => {
    const { id, artist, label, tracks, releaseYear } = d as MusicDetails;
    if (![artist, label, tracks, releaseYear].some(Boolean)) return null;

    return (
      <DetailCard key={id} title={t.details.title("Musik")} icon="🎵">
        <DetailRow label={t.details.artist} value={artist} />
        <DetailRow label="Label" value={label} />
        <DetailRow label="Tracks" value={tracks?.toString()} />
        <DetailRow label={t.details.year} value={releaseYear?.toString()} />
      </DetailCard>
    );
  },

  "details.event-details": (d, t) => {
    const { id, location, eventDate, organizer } = d as EventDetails;
    if (![location, eventDate, organizer].some(Boolean)) return null;

    return (
      <DetailCard key={id} title={t.details.title("Event")} icon="🎪">
        <DetailRow label={t.details.location} value={location} />
        <DetailRow
          label={t.details.date}
          value={
            eventDate
              ? new Date(eventDate).toLocaleDateString(t.dateLocale, {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : null
          }
        />
        <DetailRow label={t.details.organizer} value={organizer} />
      </DetailCard>
    );
  },
};

export default function DetailSection({
  details,
  type,
  rows = [],
  coverUrl,
  coverAlt,
  locale,
}: DetailSectionProps) {
  const t = getDictionary(locale);
  const filledRows = rows.filter((row) => row.values?.length);

  if (filledRows.length) {
    return (
      <RowDetailCard
        type={type}
        rows={filledRows}
        coverUrl={coverUrl}
        coverAlt={coverAlt}
        title={t.details.title(type)}
      />
    );
  }

  if (!details || details.length === 0) return null;

  const renderedDetails = details
    .map((detail) => {
      const renderer = DETAIL_RENDERERS[detail.__component];
      return renderer ? renderer(detail, t) : null;
    })
    .filter(Boolean);

  if (renderedDetails.length === 0) return null;

  return (
    <div className="space-y-4">
      {renderedDetails}
    </div>
  );
}

function RowDetailCard({
  type,
  rows,
  coverUrl,
  coverAlt,
  title,
}: {
  title: string;
  type: RezensionType;
  rows: DetailRowData[];
  coverUrl?: string;
  coverAlt?: string;
}) {
  const meta = TYPE_META[type];

  return (
    <div className="rounded-xl border border-border-subtle bg-surface-tertiary p-5">
      <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-text-secondary">
        <span>{meta.icon}</span>
        {title}
      </h3>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_180px]">
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {rows.map((row) => (
            <LinkedDetailRow key={row.label} row={row} />
          ))}
        </dl>
        {coverUrl && (
          <Image
            src={coverUrl}
            alt={coverAlt || ""}
            width={180}
            height={240}
            className="hidden aspect-[3/4] w-full rounded-lg border border-border-subtle object-cover lg:block"
          />
        )}
      </div>
    </div>
  );
}

function LinkedDetailRow({ row }: { row: DetailRowData }) {
  const text = row.values.map((value) => value.label).join(", ");
  const preservesLines = row.values.some((value) => value.label.includes("\n"));
  const isLong = preservesLines || row.values.length > 2 || text.length > 42;

  return (
    <div className={isLong ? "sm:col-span-2" : undefined}>
      <dt className="mb-0.5 text-xs text-text-muted">{row.label}</dt>
      <dd className={`text-sm font-medium leading-6 text-text-primary ${preservesLines ? "whitespace-pre-line" : ""}`}>
        {row.values.map((value, index) => (
          <span key={`${value.label}-${value.href || index}`}>
            {index > 0 && ", "}
            {value.href ? (
              <Link
                href={value.href}
                target={value.href.startsWith("http") ? "_blank" : undefined}
                rel={value.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="text-text-accent underline-offset-2 transition-colors hover:text-brand-400 hover:underline"
              >
                {value.label}
              </Link>
            ) : (
              value.label
            )}
          </span>
        ))}
      </dd>
    </div>
  );
}

function DetailCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl p-5 bg-surface-tertiary border border-border-subtle">
      <h3 className="text-sm font-semibold uppercase tracking-wider mb-4 flex items-center gap-2 text-text-secondary">
        <span>{icon}</span>
        {title}
      </h3>
      <div className="grid grid-cols-2 gap-3">{children}</div>
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  if (!value) return null;

  return (
    <div>
      <dt className="text-xs mb-0.5 text-text-muted">{label}</dt>
      <dd className="text-sm font-medium text-text-primary">{value}</dd>
    </div>
  );
}
