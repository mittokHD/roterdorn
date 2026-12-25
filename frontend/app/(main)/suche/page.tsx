"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import type { Rezension } from "@/lib/types";
import ReviewCard from "@/components/reviews/ReviewCard";
import EmptyState from "@/components/ui/EmptyState";
import { SpinnerIcon } from "@/components/ui/Icons";

interface SearchResult {
  query: string;
  data: Rezension[];
  total: number;
}

const NO_RESULT: SearchResult = { query: "", data: [], total: 0 };

export default function SuchePage() {
  // useSearchParams braucht eine Suspense-Grenze, sonst ist die Seite nicht statisch baubar.
  return (
    <Suspense>
      <Suche />
    </Suspense>
  );
}

function Suche() {
  const initialQuery = useSearchParams().get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [result, setResult] = useState<SearchResult>(NO_RESULT);

  // Debounce user input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  // Fetch results when debounced query changes
  useEffect(() => {
    if (!debouncedQuery.trim()) return;

    // Antworten auf überholte Eingaben dürfen neuere Treffer nicht überschreiben.
    const controller = new AbortController();

    const performSearch = async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}`, {
          signal: controller.signal,
        });

        if (!res.ok) throw new Error("Suche fehlgeschlagen");

        const data = await res.json();
        setResult({ query: debouncedQuery, data: data.data || [], total: data.total || 0 });
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Search error:", err);
        setResult({ query: debouncedQuery, data: [], total: 0 });
      }
    };

    performSearch();
    return () => controller.abort();
  }, [debouncedQuery]);

  const hasSearched = Boolean(debouncedQuery.trim());
  const isLoading = hasSearched && result.query !== debouncedQuery;
  const { data: results, total } = result;

  const handleSearchClick = (e: React.FormEvent) => {
    e.preventDefault();
    setDebouncedQuery(query);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-10 animate-fade-in-up">
        <h1
          className="text-3xl sm:text-4xl font-black mb-3 text-text-primary"
        >
          🔍 Suche
        </h1>
        <p className="text-base text-text-secondary">
          Durchsuche alle Rezensionen nach Titel.
        </p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearchClick} className="mb-10">
        <div className="flex gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Titel eingeben..."
            className="flex-1 rounded-xl px-5 py-3 text-sm outline-none transition-all duration-300 focus:ring-2 focus:ring-brand-500 bg-surface-tertiary text-text-primary border border-border-default"
            id="search-input"
          />
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 bg-brand-500 text-white shadow-[0_0_24px_var(--shadow-brand)]"
            id="search-submit"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <SpinnerIcon />
                Suche...
              </span>
            ) : (
              "Suchen"
            )}
          </button>
        </div>
      </form>

      {/* Results */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl aspect-[3/5] animate-shimmer"
            />
          ))}
        </div>
      )}

      {!isLoading && hasSearched && results.length > 0 && (
        <>
          <p className="mb-6 text-sm text-text-muted">
            {total} Ergebnis{total !== 1 ? "se" : ""} für &quot;{query}&quot;
            {total > results.length && ` (die neuesten ${results.length} werden angezeigt)`}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger-children">
            {results.map((rezension) => (
              <ReviewCard key={rezension.id} rezension={rezension} />
            ))}
          </div>
        </>
      )}

      {!isLoading && hasSearched && results.length === 0 && (
        <EmptyState
          icon="🔍"
          title="Keine Ergebnisse"
          description={`Für "${query}" wurden keine Rezensionen gefunden. Versuche einen anderen Suchbegriff.`}
        />
      )}

      {!hasSearched && (
        <EmptyState
          icon="✨"
          title="Suche starten"
          description="Gib einen Suchbegriff ein, um Rezensionen zu finden."
        />
      )}
    </div>
  );
}
