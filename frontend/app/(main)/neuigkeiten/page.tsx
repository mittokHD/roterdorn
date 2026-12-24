import EditorialArchive, {
  generateEditorialArchiveMetadata,
} from "@/components/editorial/EditorialArchive";

const SECTION = "neuigkeiten";

export const metadata = generateEditorialArchiveMetadata(SECTION);

export default function NeuigkeitenPage() {
  return <EditorialArchive section={SECTION} />;
}
