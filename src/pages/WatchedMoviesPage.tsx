import { useState, useEffect } from 'react';
import { ArrowLeft, Film } from 'lucide-react';
import WatchedMovieCard from '../components/WatchedMovieCard';
import { MovieWithRating } from '../types/movie';
import { movieInteractionService } from '../services/movieInteractionService';
import { tmdbService } from '../services/tmdbService';

interface WatchedMoviesPageProps {
  onBack: () => void;
}

export default function WatchedMoviesPage({ onBack }: WatchedMoviesPageProps) {
  const [watchedMovies, setWatchedMovies] = useState<MovieWithRating[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadWatchedMovies();
  }, []);

  const loadWatchedMovies = async () => {
    try {
      setLoading(true);
      setError(null);

      const watches = await movieInteractionService.getWatchedMovies();
      const partnerId = await movieInteractionService.getPartnerId();

      const moviesWithDetails = await Promise.all(
        watches.map(async (watch) => {
          try {
            const movieDetails = await tmdbService.getMovieDetails(watch.movie_tmdb_id);

            let partnerRating: number | undefined;
            if (partnerId) {
              const partnerWatch = await movieInteractionService.getPartnerMovieStatus(watch.movie_tmdb_id);
              partnerRating = partnerWatch?.rating;
            }

            return {
              id: watch.id,
              tmdb_id: watch.movie_tmdb_id,
              title: movieDetails.title,
              poster_url: tmdbService.getPosterUrl(movieDetails.poster_path, 'w500'),
              overview: movieDetails.overview,
              genres: movieDetails.genres.map(g => g.name),
              release_year: new Date(movieDetails.release_date).getFullYear(),
              status: 'watched' as const,
              ratings: {
                id: watch.id,
                couple_id: '',
                movie_id: watch.id,
                user1_rating: watch.rating,
                user2_rating: partnerRating,
                created_at: watch.watched_at,
                updated_at: watch.updated_at,
              },
              comment: watch.comment,
            } as MovieWithRating;
          } catch (err) {
            console.error(`Error loading details for movie ${watch.movie_tmdb_id}:`, err);
            return null;
          }
        })
      );

      const validMovies = moviesWithDetails.filter((movie): movie is MovieWithRating => movie !== null);
      setWatchedMovies(validMovies);
    } catch (err) {
      console.error('Error loading watched movies:', err);
      setError('Failed to load watched movies');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white pb-20">
        <div className="max-w-screen-xl mx-auto px-4 py-6">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors mb-6"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="inline-block">
                <div className="w-16 h-16 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
              </div>
              <p className="text-gray-600 mt-4 font-medium">
                Loading watched movies...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white pb-20">
        <div className="max-w-screen-xl mx-auto px-4 py-6">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors mb-6"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={loadWatchedMovies}
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white pb-20">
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
              <Film className="text-emerald-500" />
              Watched Movies
            </h1>
            <p className="text-gray-600 mt-1">
              Your favorite movies together
            </p>
          </div>
        </div>

        {watchedMovies.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <Film size={64} className="text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              No watched movies yet
            </h3>
            <p className="text-gray-600">
              Mark movies as watched and rate them to see them here!
            </p>
          </div>
        ) : (
          <div>
            <div className="mb-6">
              <p className="text-gray-600">
                You've watched <span className="font-bold text-gray-800">{watchedMovies.length}</span> movies together
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {watchedMovies.map((movie) => (
                <WatchedMovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
