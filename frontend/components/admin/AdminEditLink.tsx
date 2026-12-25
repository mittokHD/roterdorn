"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

/** Im Browser entschieden, damit die Rezensionsseite nicht pro Aufruf den Nutzer abfragt. */
export default function AdminEditLink({ documentId }: { documentId: string }) {
  const { user } = useAuth();
  if (!user?.isAdmin) return null;

  return (
    <Link
      href={`/admin/beitraege/${documentId}/bearbeiten`}
      className="inline-flex items-center rounded-lg border border-border-subtle bg-surface-tertiary px-3 py-1.5 text-sm font-semibold text-text-accent transition-colors hover:border-border-hover hover:text-brand-400"
    >
      Beitrag bearbeiten
    </Link>
  );
}
