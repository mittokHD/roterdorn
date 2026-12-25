import EditorialDetail, {
  generateEditorialDetailMetadata,
} from "@/components/editorial/EditorialDetail";
import { toLocale } from "@/lib/i18n";

const SECTION = "neuigkeiten";

interface PageProps {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { lang, slug } = await params;
  return generateEditorialDetailMetadata(SECTION, slug, toLocale(lang));
}

export default async function NeuigkeitenDetailPage({ params }: PageProps) {
  const { lang, slug } = await params;
  return <EditorialDetail section={SECTION} slug={slug} locale={toLocale(lang)} />;
}
