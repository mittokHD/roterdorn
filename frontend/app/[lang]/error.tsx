"use client";

import { useEffect } from "react";
import { useDictionary } from "@/components/i18n/LocaleProvider";
import Link from "@/components/i18n/Link";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const d = useDictionary();

  useEffect(() => {
    console.error("Route Error Caught:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] p-4 text-center">
      <div 
        className="rounded-2xl p-8 max-w-lg"
        style={{ 
          background: "var(--bg-tertiary)", 
          border: "1px solid var(--border-brand)"
        }}
      >
        <h2 className="text-2xl font-black mb-3" style={{ color: "var(--brand-500)" }}>
          {d.errors.crashTitle}
        </h2>
        <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
          {d.errors.crashText}
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-hover hover:scale-105"
            style={{
              background: "var(--brand-500)",
              color: "white",
              boxShadow: "var(--shadow-brand)",
            }}
          >
            {d.errors.reload}
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-hover hover:scale-105"
            style={{
              background: "transparent",
              color: "var(--text-primary)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            {d.common.home}
          </Link>
        </div>
      </div>
    </div>
  );
}
