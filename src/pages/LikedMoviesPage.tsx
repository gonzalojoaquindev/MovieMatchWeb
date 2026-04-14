import { useState, useEffect } from 'react';
import { ArrowLeft, Heart, Film, Loader } from 'lucide-react';
import { movieInteractionService, UserMovieVote } from '../services/movieInteractionService';
import { tmdbService } from '../services/tmdbService';
import { Movie } from '../types/movie';

interface StreamingProvider {
  name: string;
  logo_path: string;
  provider_id: number;
}

type MovieWithProviders = Movie & { providers?: StreamingProvider[] };

interface LikedMoviesPageProps {
  onBack: () => void;
}

const genreMap: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Science Fiction',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
};

export default function LikedMoviesPage({ onBack }: LikedMoviesPageProps) {
  const [likedMovies, setLikedMovies] = useState<(UserMovieVote & { movieData?: MovieWithProviders })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadLikedMovies();
  }, []);

  const loadLikedMovies = async () => {
    setLoading(true);
    setError(null);

    try {
      const votes = await movieInteractionService.getLikedMovies();

      const moviesWithData = await Promise.all(
        votes.map(async (vote) => {
          try {
            const movieDetails = await tmdbService.getMovieDetails(vote.movie_tmdb_id);
            const providers = tmdbService.getStreamingProvidersWithLogos(movieDetails, 'MX');
            const movieData: MovieWithProviders = {
              id: movieDetails.id.toString(),
              tmdb_id: movieDetails.id,
              title: movieDetails.title,
              poster_url: tmdbService.getPosterUrl(movieDetails.poster_path, 'w500'),
              backdrop_url: tmdbService.getBackdropUrl(movieDetails.backdrop_path),
              overview: movieDetails.overview || 'No description available.',
              genres: movieDetails.genres.map(g => g.name),
              release_year: movieDetails.release_date ? new Date(movieDetails.release_date).getFullYear() : 0,
              vote_average: movieDetails.vote_average,
              providers,
            };
            return { ...vote, movieData };
          } catch (err) {
            console.error(`Error loading movie ${vote.movie_tmdb_id}:`, err);
            return vote;
          }
        })
      );

      setLikedMovies(moviesWithData);
    } catch (err: any) {
      console.error('Error loading liked movies:', err);
      setError('Failed to load liked movies. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white pb-20">
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
              <Heart className="text-pink-500" fill="currentColor" />
              Liked Movies
            </h1>
            <p className="text-gray-600 mt-1">
              Movies you've liked
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-600">Loading your liked movies...</p>
            </div>
          </div>
        ) : error ? (
          <div className="bg-white rounded-3xl shadow-lg p-12 text-center">
            <div className="mb-4">
              <Film size={64} className="text-red-300 mx-auto" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Error loading movies</h3>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={loadLikedMovies}
              className="px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl font-semibold hover:from-pink-600 hover:to-rose-600 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : likedMovies.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-lg p-12 text-center">
            <div className="mb-4">
              <Heart size={64} className="text-gray-300 mx-auto" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No liked movies yet</h3>
            <p className="text-gray-600">
              Start swiping on movies to build your collection!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {likedMovies.map((vote) => {
              const movie = vote.movieData;
              if (!movie) {
                return (
                  <div
                    key={vote.id}
                    className="bg-white rounded-2xl shadow-lg overflow-hidden"
                  >
                    <div className="aspect-[2/3] bg-gray-200 flex items-center justify-center">
                      <Loader className="animate-spin text-gray-400" size={32} />
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={vote.id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-shadow cursor-pointer group"
                >
                  <div className="relative aspect-[2/3]">
                    <img
                      src={movie.poster_url}
                      alt={movie.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <p className="text-white text-sm line-clamp-3">{movie.overview}</p>
                      </div>
                    </div>
                    <div className="absolute top-3 right-3">
                      <div className="bg-pink-500 text-white p-2 rounded-full shadow-lg">
                        <Heart size={16} fill="white" />
                      </div>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-gray-800 mb-1 line-clamp-2">
                      {movie.title}
                    </h3>
                    <p className="text-gray-500 text-xs mb-2">{movie.release_year}</p>

                    {movie.providers && movie.providers.length > 0 && (
                      <div className="flex items-center gap-1.5 mb-3">
                        {movie.providers.slice(0, 4).map((provider) => (
                          <img
                            key={provider.provider_id}
                            src={tmdbService.getProviderLogoUrl(provider.logo_path, 'w45')}
                            alt={provider.name}
                            title={provider.name}
                            className="w-7 h-7 rounded-lg object-cover shadow-sm border border-gray-100"
                          />
                        ))}
                        {movie.providers.length > 4 && (
                          <span className="text-xs text-gray-400 font-medium">
                            +{movie.providers.length - 4}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-1">
                      {movie.genres.slice(0, 2).map((genre, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-pink-100 text-pink-700 rounded-full text-xs font-medium"
                        >
                          {genre}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
