import type { Metadata } from "next";
import EditorialArchive, {
  generateEditorialArchiveMetadata,
} from "@/components/editorial/EditorialArchive";
import { toLocale } from "@/lib/i18n";

const SECTION = "artikel";

export async function generateMetadata({ params }: PageProps<"/[lang]/artikel">): Promise<Metadata> {
  return generateEditorialArchiveMetadata(SECTION, toLocale((await params).lang));
}

export default async function ArtikelPage({ params }: PageProps<"/[lang]/artikel">) {
  return <EditorialArchive section={SECTION} locale={toLocale((await params).lang)} />;
}
