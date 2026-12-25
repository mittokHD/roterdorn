import type { Metadata } from "next";
import EditorialArchive, {
  generateEditorialArchiveMetadata,
} from "@/components/editorial/EditorialArchive";
import { toLocale } from "@/lib/i18n";

const SECTION = "interview";

export async function generateMetadata({ params }: PageProps<"/[lang]/interview">): Promise<Metadata> {
  return generateEditorialArchiveMetadata(SECTION, toLocale((await params).lang));
}

export default async function InterviewPage({ params }: PageProps<"/[lang]/interview">) {
  return <EditorialArchive section={SECTION} locale={toLocale((await params).lang)} />;
}
