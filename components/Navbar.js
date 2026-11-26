"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Film, Heart, Sparkles, Search, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function Navbar() {
  const { favoritesCount, searchQuery, setSearchQuery, setIsMoodModalOpen } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const isFavoritesRoute = pathname === '/favorites';
  const isMoviesRoute = pathname === '/movie';

  const handleSearchInput = (value) => {
    setSearchQuery(value);
    if (pathname !== '/' && pathname !== '/movie' && value.trim()) {
      router.push('/');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (pathname !== '/' && pathname !== '/movie') {
      router.push('/');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#141414]/95 backdrop-blur-md border-b border-zinc-800 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center space-x-6">
          <Link href="/" onClick={() => setSearchQuery('')} className="flex items-center space-x-2 group">
            <div className="w-9 h-9 rounded bg-[#e50914] flex items-center justify-center text-white shadow-lg shadow-red-950/40 group-hover:scale-105 transition-transform">
              <Film className="w-5 h-5" />
            </div>
            <span className="text-xl sm:text-2xl font-black tracking-wider text-white uppercase">
              CINE<span className="text-[#e50914]">-STREAM</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center space-x-4 text-sm font-medium">
            <Link
              href="/"
              className={`transition-colors ${pathname === '/' ? 'text-white' : 'text-zinc-400 hover:text-white'}`}
            >
              Home
            </Link>
            <Link
              href="/movie"
              className={`transition-colors ${isMoviesRoute ? 'text-white' : 'text-zinc-400 hover:text-white'}`}
            >
              Movies
            </Link>
          </nav>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-3 flex-1 justify-end">
          {!isFavoritesRoute && (
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchInput(e.target.value)}
                  placeholder="Search movies..."
                  className="w-36 sm:w-60 md:w-72 pl-9 pr-8 py-1.5 bg-zinc-900/90 border border-zinc-700 rounded-full text-sm text-white placeholder-zinc-400 focus:outline-none focus:border-[#e50914] focus:ring-1 focus:ring-[#e50914] transition-all"
                />
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5 pointer-events-none" />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </form>
          )}

          <button
            type="button"
            onClick={() => setIsMoodModalOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-900/70 to-indigo-900/70 border border-purple-500/40 text-purple-200 text-xs sm:text-sm font-medium hover:border-purple-400 hover:text-white transition-all shadow-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="hidden md:inline">AI Mood</span>
            <span className="md:hidden">Mood</span>
          </button>

          <Link
            href="/favorites"
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-all ${
              isFavoritesRoute
                ? 'bg-[#e50914] text-white border-[#e50914]'
                : 'bg-zinc-900/90 text-zinc-300 border-zinc-700 hover:border-zinc-500 hover:text-white'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${favoritesCount > 0 ? 'fill-current text-[#e50914]' : ''} ${
                isFavoritesRoute ? 'text-white fill-current' : ''
              }`}
            />
            <span className="hidden sm:inline">Favorites</span>
            {favoritesCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-zinc-800 text-zinc-200 text-xs rounded-full font-mono">
                {favoritesCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
