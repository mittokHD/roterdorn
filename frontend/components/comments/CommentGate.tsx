"use client";

import Link from "@/components/i18n/Link";
import { useAuth } from "@/contexts/AuthContext";
import CommentForm from "./CommentForm";
import { useDictionary } from "@/components/i18n/LocaleProvider";

interface CommentGateProps {
  rezensionId: string;
}

export default function CommentGate({ rezensionId }: CommentGateProps) {
  const { user, isLoading } = useAuth();
  const d = useDictionary();

  if (isLoading) return null;

  if (!user) {
    return (
      <div className="rounded-xl p-6 text-center bg-surface-tertiary border border-border-subtle">
        <p className="text-sm text-text-secondary mb-4">
          {d.comments.loginRequired}
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/login"
            className="px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 bg-[color:var(--brand-500)] text-white shadow-[0_0_15px_var(--brand-500)]"
          >
            {d.common.login}
          </Link>
          <Link
            href="/registrieren"
            className="px-5 py-2 rounded-xl text-sm font-medium transition-all duration-200 border border-border-subtle text-text-secondary hover:border-border-hover hover:text-text-primary"
          >
            {d.common.register}
          </Link>
        </div>
      </div>
    );
  }

  return <CommentForm rezensionId={rezensionId} />;
}
