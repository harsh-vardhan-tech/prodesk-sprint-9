import { fetchPopularMovies } from '@/lib/tmdb';
import { MovieExplorer } from '@/components/MovieExplorer';

export default async function HomePage() {
  const data = await fetchPopularMovies(1);

  return (
    <MovieExplorer
      initialMovies={data.results || []}
      initialTotalPages={data.total_pages || 1}
    />
  );
}
