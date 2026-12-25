import EditorialArchive, {
  generateEditorialArchiveMetadata,
} from "@/components/editorial/EditorialArchive";

const SECTION = "artikel";

export const metadata = generateEditorialArchiveMetadata(SECTION);

export default function ArtikelPage() {
  return <EditorialArchive section={SECTION} />;
}
