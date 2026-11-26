import { fetchPopularMovies } from '@/lib/tmdb';
import { MovieExplorer } from '@/components/MovieExplorer';

export const metadata = {
  title: 'Popular Movies | Cine-Stream',
  description: 'Browse server-rendered popular movies on Cine-Stream.',
};

export default async function MoviesPage() {
  const data = await fetchPopularMovies(1);

  return (
    <MovieExplorer
      initialMovies={data.results || []}
      initialTotalPages={data.total_pages || 1}
      heading="All Popular Movies"
      subtitle="Rendered on the server inside the /movie route"
    />
  );
}
