import type { Metadata } from "next";
import EditorialArchive, {
  generateEditorialArchiveMetadata,
} from "@/components/editorial/EditorialArchive";
import { toLocale } from "@/lib/i18n";

const SECTION = "neuigkeiten";

export async function generateMetadata({ params }: PageProps<"/[lang]/neuigkeiten">): Promise<Metadata> {
  return generateEditorialArchiveMetadata(SECTION, toLocale((await params).lang));
}

export default async function NeuigkeitenPage({ params }: PageProps<"/[lang]/neuigkeiten">) {
  return <EditorialArchive section={SECTION} locale={toLocale((await params).lang)} />;
}
