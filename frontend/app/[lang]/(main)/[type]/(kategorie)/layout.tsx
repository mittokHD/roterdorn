import { notFound } from "next/navigation";
import { TYPE_SLUG_MAP } from "@/lib/types";

// Check in the layout, i.e. before the loading skeleton: only this way unknown types return 404.
export default async function KategorieLayout({ children, params }: LayoutProps<"/[lang]/[type]">) {
  const { type } = await params;
  if (!TYPE_SLUG_MAP[type]) notFound();

  return children;
}
