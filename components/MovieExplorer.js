"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { fetchPopularMovies, searchMovies, matchMovieByMood } from '@/lib/tmdb';
import { useDebounce } from '@/hooks/useDebounce';
import { useApp } from '@/context/AppContext';
import { MovieGrid } from '@/components/MovieGrid';

export function MovieExplorer({
  initialMovies,
  initialTotalPages = 1,
  heading = 'Popular Releases',
  subtitle = 'Server-side rendered initial catalog with client-side search and infinite scroll',
}) {
  const { searchQuery, setSearchQuery, setIsMoodModalOpen } = useApp();
  const [movies, setMovies] = useState(initialMovies);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [inlineMood, setInlineMood] = useState('');
  const [isMatching, setIsMatching] = useState(false);

  const debouncedSearch = useDebounce(searchQuery, 500);
  const observer = useRef(null);
  const hasMounted = useRef(false);

  const loadMoreMovies = useCallback(async (query, nextPage) => {
    setIsLoadingMore(true);
    try {
      const response = query.trim()
        ? await searchMovies(query, nextPage)
        : await fetchPopularMovies(nextPage);

      setTotalPages(response.total_pages || 1);
      setPage(nextPage);
      setMovies((prev) => {
        const existingIds = new Set(prev.map((m) => m.id));
        const filteredNew = response.results.filter((m) => !existingIds.has(m.id));
        return [...prev, ...filteredNew];
      });
    } catch {
    } finally {
      setIsLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }

    const trimmed = debouncedSearch.trim();
    if (!trimmed) {
      setMovies(initialMovies);
      setPage(1);
      setTotalPages(initialTotalPages);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    async function runSearch() {
      setIsLoading(true);
      try {
        const response = await searchMovies(trimmed, 1);
        if (!cancelled) {
          setMovies(response.results);
          setPage(1);
          setTotalPages(response.total_pages || 1);
        }
      } catch {
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    runSearch();
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, initialMovies, initialTotalPages]);

  const lastMovieElementRef = useCallback(
    (node) => {
      if (isLoading || isLoadingMore) return;
      if (typeof IntersectionObserver === 'undefined') return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries[0] && entries[0].isIntersecting && page < totalPages) {
            loadMoreMovies(debouncedSearch, page + 1);
          }
        },
        { threshold: 0.2 }
      );

      if (node) observer.current.observe(node);
    },
    [isLoading, isLoadingMore, page, totalPages, debouncedSearch, loadMoreMovies]
  );

  const handleInlineMoodSubmit = async (e) => {
    e.preventDefault();
    if (!inlineMood.trim() || isMatching) return;
    setIsMatching(true);
    try {
      const matched = await matchMovieByMood(inlineMood);
      setSearchQuery(matched);
      setInlineMood('');
    } finally {
      setIsMatching(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16">
      <div className="mb-8 p-4 sm:p-5 rounded-xl bg-zinc-900/90 border border-zinc-800 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-purple-950/50">
            <Sparkles className="w-5 h-5 text-purple-200" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-sm font-bold text-white tracking-tight">AI Mood Matcher</span>
              <button
                type="button"
                onClick={() => setIsMoodModalOpen(true)}
                className="text-[11px] px-2 py-0.5 rounded bg-purple-950/60 text-purple-300 border border-purple-800/60 hover:text-white transition-colors cursor-pointer"
              >
                Presets
              </button>
            </div>
            <p className="text-xs text-zinc-400">Describe your mood or vibe to discover matching movies</p>
          </div>
        </div>

        <form onSubmit={handleInlineMoodSubmit} className="flex items-center gap-2 w-full md:max-w-md">
          <input
            type="text"
            value={inlineMood}
            onChange={(e) => setInlineMood(e.target.value)}
            placeholder="e.g. cozy rainy day, sad but action..."
            className="flex-1 px-4 py-2 bg-zinc-950 border border-zinc-700 rounded-lg text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
          />
          <button
            type="submit"
            disabled={isMatching || !inlineMood.trim()}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 transition-all shrink-0 shadow-md flex items-center space-x-1.5 cursor-pointer"
          >
            {isMatching ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>Match</span>
          </button>
        </form>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            {debouncedSearch ? `Search Results for "${debouncedSearch}"` : heading}
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            {debouncedSearch
              ? 'Showing matching titles with 500ms debounced search'
              : subtitle}
          </p>
        </div>
      </div>

      <MovieGrid
        movies={movies}
        isLoading={isLoading}
        isLoadingMore={isLoadingMore}
        observerRef={lastMovieElementRef}
        hasMore={page < totalPages}
      />
    </main>
  );
}
