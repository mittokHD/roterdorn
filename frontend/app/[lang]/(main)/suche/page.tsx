"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import type { Rezension } from "@/lib/types";
import ReviewCard from "@/components/reviews/ReviewCard";
import EmptyState from "@/components/ui/EmptyState";
import { SpinnerIcon } from "@/components/ui/Icons";
import { useDictionary, useLocale } from "@/components/i18n/LocaleProvider";

interface SearchResult {
  query: string;
  data: Rezension[];
  total: number;
}

const NO_RESULT: SearchResult = { query: "", data: [], total: 0 };

export default function SuchePage() {
  // useSearchParams needs a Suspense boundary, otherwise the page cannot be built statically.
  return (
    <Suspense>
      <Suche />
    </Suspense>
  );
}

function Suche() {
  const locale = useLocale();
  const d = useDictionary();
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

    // Responses to outdated input must not overwrite newer results.
    const controller = new AbortController();

    const performSearch = async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}`, {
          signal: controller.signal,
        });

        if (!res.ok) throw new Error("Search request failed");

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
          🔍 {d.common.search}
        </h1>
        <p className="text-base text-text-secondary">
          {d.search.intro}
        </p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearchClick} className="mb-10">
        <div className="flex gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={d.search.placeholder}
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
                {d.search.searching}
              </span>
            ) : (
              d.search.submit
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
            {d.search.results(total, query)}
            {total > results.length && ` ${d.search.showingLatest(results.length)}`}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger-children">
            {results.map((rezension) => (
              <ReviewCard key={rezension.id} rezension={rezension} locale={locale} />
            ))}
          </div>
        </>
      )}

      {!isLoading && hasSearched && results.length === 0 && (
        <EmptyState
          icon="🔍"
          title={d.search.noneTitle}
          description={d.search.noneText(query)}
        />
      )}

      {!hasSearched && (
        <EmptyState
          icon="✨"
          title={d.search.startTitle}
          description={d.search.startText}
        />
      )}
    </div>
  );
}
