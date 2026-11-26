"use client";

import { Heart } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function FavoriteButton({ movie }) {
  const { isFavorite, toggleFavorite } = useApp();
  const favorite = isFavorite(movie.id);

  return (
    <button
      type="button"
      onClick={() => toggleFavorite(movie)}
      className={`inline-flex items-center space-x-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all border cursor-pointer ${
        favorite
          ? 'bg-[#e50914] text-white border-[#e50914] shadow-lg shadow-red-950/50'
          : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800'
      }`}
    >
      <Heart className={`w-4 h-4 ${favorite ? 'fill-current' : ''}`} />
      <span>{favorite ? 'Saved in Favorites' : 'Add to Favorites'}</span>
    </button>
  );
}
