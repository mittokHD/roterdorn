import EditorialArchive, {
  generateEditorialArchiveMetadata,
} from "@/components/editorial/EditorialArchive";

const SECTION = "interview";

export const metadata = generateEditorialArchiveMetadata(SECTION);

export default function InterviewPage() {
  return <EditorialArchive section={SECTION} />;
}
