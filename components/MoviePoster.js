"use client";

import { useState } from 'react';
import Image from 'next/image';
import { Film } from 'lucide-react';

export function MoviePoster({
  src,
  alt,
  sizes = '(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw',
  priority = false,
  className = 'object-cover',
}) {
  const [imageError, setImageError] = useState(false);

  if (!src || imageError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-zinc-800/80 text-zinc-500">
        <Film className="w-10 h-10 mb-2 opacity-40 text-zinc-400" />
        <span className="text-xs font-medium text-zinc-400 line-clamp-2">
          {alt}
        </span>
        <span className="text-[10px] text-zinc-600 mt-1">No Poster Available</span>
      </div>
    );
  }

  return (
    <Image
      key={src}
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      onError={() => setImageError(true)}
      className={className}
    />
  );
}
