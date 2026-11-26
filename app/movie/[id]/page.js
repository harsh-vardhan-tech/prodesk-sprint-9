import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Star, Users, Clock } from 'lucide-react';
import { fetchMovieById, getBackdropUrl, getPosterUrl } from '@/lib/tmdb';
import { MoviePoster } from '@/components/MoviePoster';
import { FavoriteButton } from '@/components/FavoriteButton';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const movie = await fetchMovieById(id);

  if (!movie) {
    return {
      title: 'Movie Not Found | Cine-Stream',
      description: 'The requested movie could not be found on Cine-Stream.',
    };
  }

  const releaseYear = movie.release_date
    ? String(movie.release_date).slice(0, 4)
    : '';
  const yearLabel = releaseYear ? ` (${releaseYear})` : '';

  return {
    title: `${movie.title}${yearLabel} | Cine-Stream`,
    description:
      movie.overview ||
      `Explore rating, release date, and overview for ${movie.title} on Cine-Stream.`,
  };
}

export default async function MovieDetailPage({ params }) {
  const { id } = await params;
  const movie = await fetchMovieById(id);

  if (!movie) {
    notFound();
  }

  const posterUrl = getPosterUrl(movie.poster_path);
  const backdropUrl = getBackdropUrl(movie);
  const releaseYear = movie.release_date
    ? String(movie.release_date).slice(0, 4)
    : 'N/A';

  return (
    <main className="min-h-[85vh]">
      <div className="relative w-full bg-zinc-950 border-b border-zinc-800/80 overflow-hidden">
        {backdropUrl && (
          <div className="absolute inset-0">
            <MoviePoster
              src={backdropUrl}
              alt={movie.title}
              sizes="100vw"
              priority
              className="object-cover opacity-25 blur-sm scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/80 to-black/60" />
          </div>
        )}

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Link
            href="/"
            className="inline-flex items-center text-xs sm:text-sm font-medium text-zinc-300 hover:text-white mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Back to Movies
          </Link>

          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="relative w-52 sm:w-64 aspect-[2/3] rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 shadow-2xl shrink-0 mx-auto md:mx-0">
              <MoviePoster
                src={posterUrl}
                alt={movie.title}
                sizes="(max-width: 768px) 220px, 256px"
                priority
              />
            </div>

            <div className="flex-1 space-y-5">
              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
                  {movie.title}
                </h1>
                {movie.tagline && (
                  <p className="text-sm sm:text-base text-zinc-400 italic mt-2">
                    {movie.tagline}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-mono text-zinc-300">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 font-bold">
                  <Star className="w-4 h-4 fill-amber-400 mr-1.5" />
                  {movie.vote_average ? Number(movie.vote_average).toFixed(1) : 'NR'} / 10
                </span>

                <span className="inline-flex items-center px-3 py-1 rounded-full bg-zinc-900/90 border border-zinc-800">
                  <Calendar className="w-3.5 h-3.5 mr-1.5 text-zinc-400" />
                  {movie.release_date || releaseYear}
                </span>

                {movie.vote_count > 0 && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-zinc-900/90 border border-zinc-800">
                    <Users className="w-3.5 h-3.5 mr-1.5 text-zinc-400" />
                    {movie.vote_count.toLocaleString()} votes
                  </span>
                )}

                {movie.runtime && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-zinc-900/90 border border-zinc-800">
                    <Clock className="w-3.5 h-3.5 mr-1.5 text-zinc-400" />
                    {typeof movie.runtime === 'number' ? `${movie.runtime} min` : movie.runtime}
                  </span>
                )}
              </div>

              {Array.isArray(movie.genres) && movie.genres.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {movie.genres.map((genre) => (
                    <span
                      key={genre.id}
                      className="px-3 py-1 text-xs rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300"
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-2">
                <h2 className="text-xs uppercase font-semibold text-zinc-400 tracking-wider mb-2">
                  Overview
                </h2>
                <p className="text-sm sm:text-base text-zinc-200 leading-relaxed max-w-2xl">
                  {movie.overview || 'No description available for this movie.'}
                </p>
              </div>

              <div className="pt-3">
                <FavoriteButton movie={movie} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
