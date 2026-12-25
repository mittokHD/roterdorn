import EditorialDetail, {
  generateEditorialDetailMetadata,
} from "@/components/editorial/EditorialDetail";

const SECTION = "artikel";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  return generateEditorialDetailMetadata(SECTION, slug);
}

export default async function ArtikelDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <EditorialDetail section={SECTION} slug={slug} />;
}
