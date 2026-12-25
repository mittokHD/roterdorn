import { notFound } from "next/navigation";
import { TYPE_SLUG_MAP } from "@/lib/types";

// Prüfung im Layout, also vor dem Lade-Skelett: nur so liefern unbekannte Typen Status 404.
export default async function KategorieLayout({ children, params }: LayoutProps<"/[type]">) {
  const { type } = await params;
  if (!TYPE_SLUG_MAP[type]) notFound();

  return children;
}
