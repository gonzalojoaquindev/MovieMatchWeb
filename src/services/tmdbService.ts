const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  popularity: number;
  original_language: string;
}

export interface TMDBMovieDetails extends TMDBMovie {
  genres: { id: number; name: string }[];
  runtime: number;
  budget: number;
  revenue: number;
  tagline: string;
  status: string;
  'watch/providers'?: TMDBWatchProviders;
}

export interface TMDBWatchProviders {
  results: {
    [countryCode: string]: {
      link: string;
      flatrate?: Array<{
        logo_path: string;
        provider_id: number;
        provider_name: string;
        display_priority: number;
      }>;
      rent?: Array<{
        logo_path: string;
        provider_id: number;
        provider_name: string;
        display_priority: number;
      }>;
      buy?: Array<{
        logo_path: string;
        provider_id: number;
        provider_name: string;
        display_priority: number;
      }>;
    };
  };
}

export interface TMDBResponse {
  page: number;
  results: TMDBMovie[];
  total_pages: number;
  total_results: number;
}

export interface TMDBVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
  published_at: string;
}

export interface TMDBVideosResponse {
  id: number;
  results: TMDBVideo[];
}

export const tmdbService = {
  getPopularMovies: async (page: number = 1): Promise<TMDBResponse> => {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&language=es-ES&page=${page}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch popular movies');
    }

    return response.json();
  },

  getTopRatedMovies: async (page: number = 1): Promise<TMDBResponse> => {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/top_rated?api_key=${TMDB_API_KEY}&language=es-ES&page=${page}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch top rated movies');
    }

    return response.json();
  },

  getNowPlayingMovies: async (page: number = 1): Promise<TMDBResponse> => {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/now_playing?api_key=${TMDB_API_KEY}&language=es-ES&page=${page}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch now playing movies');
    }

    return response.json();
  },

  getUpcomingMovies: async (page: number = 1): Promise<TMDBResponse> => {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/upcoming?api_key=${TMDB_API_KEY}&language=es-ES&page=${page}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch upcoming movies');
    }

    return response.json();
  },

  searchMovies: async (query: string, page: number = 1): Promise<TMDBResponse> => {
    const response = await fetch(
      `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&language=es-ES&query=${encodeURIComponent(query)}&page=${page}`
    );

    if (!response.ok) {
      throw new Error('Failed to search movies');
    }

    return response.json();
  },

  getMovieDetails: async (movieId: number): Promise<TMDBMovieDetails> => {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}&language=es-ES&append_to_response=watch/providers`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch movie details');
    }

    return response.json();
  },

  getMovieVideos: async (movieId: number): Promise<TMDBVideosResponse> => {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/${movieId}/videos?api_key=${TMDB_API_KEY}&language=es-ES`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch movie videos');
    }

    const data: TMDBVideosResponse = await response.json();

    if (data.results.length === 0) {
      const fallbackResponse = await fetch(
        `${TMDB_BASE_URL}/movie/${movieId}/videos?api_key=${TMDB_API_KEY}&language=en-US`
      );
      if (fallbackResponse.ok) {
        return fallbackResponse.json();
      }
    }

    return data;
  },

  getTrailerKey: (videos: TMDBVideo[]): string | null => {
    const youtubeVideos = videos.filter(v => v.site === 'YouTube');
    const officialTrailer = youtubeVideos.find(v => v.type === 'Trailer' && v.official);
    if (officialTrailer) return officialTrailer.key;
    const anyTrailer = youtubeVideos.find(v => v.type === 'Trailer');
    if (anyTrailer) return anyTrailer.key;
    const teaser = youtubeVideos.find(v => v.type === 'Teaser');
    if (teaser) return teaser.key;
    return youtubeVideos[0]?.key ?? null;
  },

  getDiscoverMovies: async (page: number = 1, excludeGenres?: number[]): Promise<TMDBResponse> => {
    let url = `${TMDB_BASE_URL}/discover/movie?api_key=${TMDB_API_KEY}&language=es-ES&page=${page}&sort_by=popularity.desc&include_adult=false&vote_count.gte=100`;

    if (excludeGenres && excludeGenres.length > 0) {
      url += `&without_genres=${excludeGenres.join(',')}`;
    }

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Failed to discover movies');
    }

    return response.json();
  },

  getStreamingProviders: (movieDetails: TMDBMovieDetails, countryCode: string = 'MX'): string[] => {
    const providers = movieDetails['watch/providers']?.results[countryCode];
    if (!providers || !providers.flatrate) return [];

    return providers.flatrate.map(p => p.provider_name);
  },

  getStreamingProvidersWithLogos: (movieDetails: TMDBMovieDetails, countryCode: string = 'MX'): Array<{ name: string; logo_path: string; provider_id: number }> => {
    const providers = movieDetails['watch/providers']?.results[countryCode];
    if (!providers || !providers.flatrate) return [];

    return providers.flatrate.map(p => ({
      name: p.provider_name,
      logo_path: p.logo_path,
      provider_id: p.provider_id,
    }));
  },

  getProviderLogoUrl: (logoPath: string, size: 'w45' | 'w92' | 'w154' | 'w185' = 'w92'): string => {
    return `${TMDB_IMAGE_BASE_URL}/${size}${logoPath}`;
  },

  getPosterUrl: (path: string | null, size: 'w185' | 'w342' | 'w500' | 'w780' | 'original' = 'w500'): string => {
    if (!path) return 'https://via.placeholder.com/500x750?text=No+Image';
    return `${TMDB_IMAGE_BASE_URL}/${size}${path}`;
  },

  getBackdropUrl: (path: string | null, size: 'w300' | 'w780' | 'w1280' | 'original' = 'w1280'): string => {
    if (!path) return 'https://via.placeholder.com/1280x720?text=No+Image';
    return `${TMDB_IMAGE_BASE_URL}/${size}${path}`;
  },
};
