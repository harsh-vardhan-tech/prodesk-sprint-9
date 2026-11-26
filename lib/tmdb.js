import {
  FALLBACK_MOVIES_PAGE_1,
  FALLBACK_MOVIES_PAGE_2,
  FALLBACK_MOVIES_PAGE_3,
  ALL_FALLBACK_MOVIES,
} from '@/data/fallbackMovies';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
export const TMDB_BACKDROP_BASE = 'https://image.tmdb.org/t/p/original';

const OMDB_API_URL = 'https://www.omdbapi.com/';
const OMDB_API_KEY = 'trilogy';

function getApiKey() {
  return process.env.TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_API_KEY || '';
}

export function getPosterUrl(posterPath) {
  if (!posterPath) return null;
  if (posterPath.startsWith('http')) return posterPath;
  return `${TMDB_IMAGE_BASE}${posterPath}`;
}

export function getBackdropUrl(movie) {
  if (!movie) return null;
  if (movie.backdrop_path) {
    return movie.backdrop_path.startsWith('http')
      ? movie.backdrop_path
      : `${TMDB_BACKDROP_BASE}${movie.backdrop_path}`;
  }
  return getPosterUrl(movie.poster_path);
}

function mapOmdbToMovie(item, index = 0) {
  const numId = parseInt(item.imdbID.replace(/\D/g, ''), 10) || 100000 + index;
  const releaseYear = item.Year ? item.Year.split('–')[0].trim() : '2020';
  const scoreSeed = numId % 20;
  const rating = Number((7.4 + scoreSeed * 0.1).toFixed(1));
  const poster =
    item.Poster && item.Poster !== 'N/A' && item.Poster.startsWith('http')
      ? item.Poster
      : null;

  return {
    id: numId,
    title: item.Title,
    overview: item.Plot && item.Plot !== 'N/A'
      ? item.Plot
      : `${item.Title} (${item.Year}). An acclaimed cinematic discovery presented in high definition.`,
    poster_path: poster,
    backdrop_path: poster,
    release_date: `${releaseYear}-01-01`,
    vote_average: item.imdbRating && item.imdbRating !== 'N/A' ? Number(item.imdbRating) : rating,
    vote_count: 1200 + (numId % 18000),
    genre_ids: [28, 12],
    tagline: item.Genre && item.Genre !== 'N/A' ? item.Genre : undefined,
    runtime: item.Runtime && item.Runtime !== 'N/A' ? item.Runtime : undefined,
  };
}

export async function fetchPopularMovies(page = 1) {
  const apiKey = getApiKey();

  if (apiKey) {
    try {
      const response = await fetch(
        `${TMDB_BASE_URL}/movie/popular?api_key=${apiKey}&page=${page}&include_adult=false`,
        { next: { revalidate: 3600 } }
      );
      if (response.ok) {
        return await response.json();
      }
    } catch {
    }
  }

  if (page === 1) {
    return { page: 1, results: FALLBACK_MOVIES_PAGE_1, total_pages: 50, total_results: 500 };
  }
  if (page === 2) {
    return { page: 2, results: FALLBACK_MOVIES_PAGE_2, total_pages: 50, total_results: 500 };
  }
  if (page === 3) {
    return { page: 3, results: FALLBACK_MOVIES_PAGE_3, total_pages: 50, total_results: 500 };
  }

  try {
    const omdbRes = await fetch(
      `${OMDB_API_URL}?apikey=${OMDB_API_KEY}&s=movie&page=${page - 3}&type=movie`
    );
    if (omdbRes.ok) {
      const data = await omdbRes.json();
      if (data.Search && data.Search.length > 0) {
        return {
          page,
          results: data.Search.map(mapOmdbToMovie),
          total_pages: 50,
          total_results: parseInt(data.totalResults || '500', 10),
        };
      }
    }
  } catch {
  }

  return { page, results: [], total_pages: page, total_results: 20 };
}

export async function searchMovies(query, page = 1) {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return fetchPopularMovies(page);
  }

  const apiKey = getApiKey();
  if (apiKey) {
    try {
      const response = await fetch(
        `${TMDB_BASE_URL}/search/movie?api_key=${apiKey}&query=${encodeURIComponent(trimmed)}&page=${page}&include_adult=false`
      );
      if (response.ok) {
        return await response.json();
      }
    } catch {
    }
  }

  try {
    const omdbRes = await fetch(
      `${OMDB_API_URL}?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(trimmed)}&page=${page}&type=movie`
    );
    if (omdbRes.ok) {
      const data = await omdbRes.json();
      if (data.Search && data.Search.length > 0) {
        const totalResults = parseInt(data.totalResults || '10', 10);
        return {
          page,
          results: data.Search.map(mapOmdbToMovie),
          total_pages: Math.ceil(totalResults / 10),
          total_results: totalResults,
        };
      }
    }
  } catch {
  }

  const matched = ALL_FALLBACK_MOVIES.filter(
    (movie) =>
      movie.title.toLowerCase().includes(trimmed) ||
      movie.overview.toLowerCase().includes(trimmed)
  );

  return {
    page: 1,
    results: matched,
    total_pages: 1,
    total_results: matched.length,
  };
}

export async function fetchMovieById(id) {
  const apiKey = getApiKey();

  if (apiKey) {
    try {
      const response = await fetch(
        `${TMDB_BASE_URL}/movie/${encodeURIComponent(id)}?api_key=${apiKey}`,
        { next: { revalidate: 3600 } }
      );
      if (response.ok) {
        return await response.json();
      }
    } catch {
    }
  }

  const localMovie = ALL_FALLBACK_MOVIES.find(
    (movie) => String(movie.id) === String(id)
  );
  if (localMovie) {
    return localMovie;
  }

  try {
    const numericPart = String(id).replace(/\D/g, '');
    if (numericPart) {
      const imdbId = `tt${numericPart.padStart(7, '0')}`;
      const omdbRes = await fetch(
        `${OMDB_API_URL}?apikey=${OMDB_API_KEY}&i=${imdbId}&plot=full`,
        { next: { revalidate: 3600 } }
      );
      if (omdbRes.ok) {
        const data = await omdbRes.json();
        if (data && data.Response === 'True' && data.Title) {
          return mapOmdbToMovie(data);
        }
      }
    }
  } catch {
  }

  return null;
}

export async function matchMovieByMood(moodQuery) {
  const query = moodQuery.toLowerCase();
  const geminiApiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';

  if (geminiApiKey) {
    try {
      const prompt = `Suggest ONE movie based on this mood: "${moodQuery}". Return ONLY the movie title as a plaintext string with no formatting, markdown, or punctuation.`;
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const title = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (title) return title.replace(/['"]+/g, '');
      }
    } catch {
    }
  }

  if (query.includes('sad') && (query.includes('action') || query.includes('fight'))) {
    return 'Deadpool & Wolverine';
  }
  if (query.includes('sad') || query.includes('cry') || query.includes('depress') || query.includes('emotional')) {
    return 'The Shawshank Redemption';
  }
  if (query.includes('space') || query.includes('science') || query.includes('cosmos') || query.includes('universe')) {
    return 'Interstellar';
  }
  if (query.includes('mind') || query.includes('dream') || query.includes('puzzle') || query.includes('twist')) {
    return 'Inception';
  }
  if (query.includes('happy') || query.includes('fun') || query.includes('family') || query.includes('kid') || query.includes('laugh')) {
    return 'Inside Out 2';
  }
  if (query.includes('action') || query.includes('adrenaline') || query.includes('chase') || query.includes('car')) {
    return 'Mad Max: Fury Road';
  }
  if (query.includes('superhero') || query.includes('spider') || query.includes('hero') || query.includes('comic')) {
    return 'Spider-Man: Across the Spider-Verse';
  }
  if (query.includes('dark') || query.includes('crime') || query.includes('batman') || query.includes('gotham')) {
    return 'The Dark Knight';
  }
  if (query.includes('weird') || query.includes('multiverse') || query.includes('chaos') || query.includes('crazy')) {
    return 'Everything Everywhere All at Once';
  }
  if (query.includes('horror') || query.includes('scary') || query.includes('alien') || query.includes('creepy')) {
    return 'The Substance';
  }
  if (query.includes('love') || query.includes('romance') || query.includes('romantic')) {
    return 'Titanic';
  }
  if (query.includes('war') || query.includes('history') || query.includes('nazi') || query.includes('soldier')) {
    return "Schindler's List";
  }
  if (query.includes('fantasy') || query.includes('magic') || query.includes('ring') || query.includes('wizard')) {
    return 'The Lord of the Rings: The Fellowship of the Ring';
  }
  if (query.includes('tech') || query.includes('ai') || query.includes('matrix') || query.includes('cyber')) {
    return 'The Matrix';
  }

  return 'Dune: Part Two';
}
