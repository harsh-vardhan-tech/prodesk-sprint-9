import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider } from '@/context/AppContext';
import { Navbar } from '@/components/Navbar';
import { MovieExplorer } from '@/components/MovieExplorer';
import { FavoritesView } from '@/components/FavoritesView';
import { FALLBACK_MOVIES_PAGE_1 } from '@/data/fallbackMovies';
import { fetchPopularMovies, fetchMovieById, matchMovieByMood } from '@/lib/tmdb';
import { generateMetadata } from '@/app/movie/[id]/page';

function renderWithProvider(ui) {
  return render(<AppProvider>{ui}</AppProvider>);
}

describe('Cine-Stream Next.js 15 App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('fetches popular movies and movie by id on server helpers', async () => {
    const popular = await fetchPopularMovies(1);
    expect(popular.results.length).toBeGreaterThan(0);

    const movie = await fetchMovieById(157336);
    expect(movie).not.toBeNull();
    expect(movie.title).toBe('Interstellar');
  });

  it('generates dynamic seo title and description in generateMetadata', async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ id: '157336' }),
    });

    expect(meta.title).toBe('Interstellar (2014) | Cine-Stream');
    expect(meta.description).toContain('wormhole');
  });

  it('renders server-provided initial movies without client useEffect fetch', () => {
    renderWithProvider(
      <>
        <Navbar />
        <MovieExplorer initialMovies={FALLBACK_MOVIES_PAGE_1} initialTotalPages={5} />
      </>
    );

    expect(screen.getByText('Deadpool & Wolverine')).toBeInTheDocument();
    expect(screen.getByText('Interstellar')).toBeInTheDocument();
  });

  it('searches movies using the navbar search input', async () => {
    renderWithProvider(
      <>
        <Navbar />
        <MovieExplorer initialMovies={FALLBACK_MOVIES_PAGE_1} initialTotalPages={5} />
      </>
    );

    const searchInput = screen.getByPlaceholderText(/search movies/i);
    await userEvent.type(searchInput, 'Godfather');

    await waitFor(
      () => {
        expect(screen.getByText('The Godfather')).toBeInTheDocument();
      },
      { timeout: 3000 }
    );
  });

  it('saves favorites to localStorage and renders them in FavoritesView', async () => {
    renderWithProvider(
      <>
        <Navbar />
        <MovieExplorer initialMovies={FALLBACK_MOVIES_PAGE_1} initialTotalPages={5} />
        <FavoritesView />
      </>
    );

    const heartButton = screen.getByRole('button', {
      name: /add interstellar to favorites/i,
    });
    await userEvent.click(heartButton);

    const stored = JSON.parse(localStorage.getItem('cine_stream_favorites') || '[]');
    expect(stored.length).toBe(1);
    expect(stored[0].title).toBe('Interstellar');
    expect(screen.getByRole('heading', { name: /my favorites/i })).toBeInTheDocument();
  });

  it('matches movie titles by mood', async () => {
    const title = await matchMovieByMood('I want a space movie');
    expect(title).toBe('Interstellar');
  });
});
