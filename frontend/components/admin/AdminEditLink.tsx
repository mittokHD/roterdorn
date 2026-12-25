"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

/** Decided in the browser so that the review page does not query the user on every request. */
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
