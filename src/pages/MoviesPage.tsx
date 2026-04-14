import { useState, useEffect } from 'react';
import { Film } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import MovieMatchModal from '../components/MovieMatchModal';
import MovieMemoryForm from '../components/MovieMemoryForm';
import QuickWatchedModal from '../components/QuickWatchedModal';
import MovieCompatibility from '../components/MovieCompatibility';
import { Movie } from '../types/movie';
import { tmdbService, TMDBMovie } from '../services/tmdbService';
import { movieInteractionService, PartnerMovieStatus } from '../services/movieInteractionService';

type MoviesPageProps = Record<string, never>;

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

const convertTMDBToMovie = (tmdbMovie: TMDBMovie, streamingPlatforms?: string[]): Movie => {
  return {
    id: tmdbMovie.id.toString(),
    tmdb_id: tmdbMovie.id,
    title: tmdbMovie.title,
    poster_url: tmdbService.getPosterUrl(tmdbMovie.poster_path, 'w500'),
    backdrop_url: tmdbService.getBackdropUrl(tmdbMovie.backdrop_path),
    overview: tmdbMovie.overview || 'No description available.',
    genres: tmdbMovie.genre_ids.map(id => genreMap[id] || 'Unknown'),
    release_year: tmdbMovie.release_date ? new Date(tmdbMovie.release_date).getFullYear() : 0,
    vote_average: tmdbMovie.vote_average,
    streaming_platforms: streamingPlatforms,
  };
};

export default function MoviesPage(_: MoviesPageProps) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [currentMovieIndex, setCurrentMovieIndex] = useState(0);
  const [matchedMovie, setMatchedMovie] = useState<Movie | null>(null);
  const [showMemoryForm, setShowMemoryForm] = useState<Movie | null>(null);
  const [showQuickWatchedModal, setShowQuickWatchedModal] = useState<Movie | null>(null);
  const [votes, setVotes] = useState<Record<string, 'like' | 'skip'>>({});
  const [watchedMovies, setWatchedMovies] = useState<Record<string, number | undefined>>({});
  const [partnerStatuses, setPartnerStatuses] = useState<Record<number, PartnerMovieStatus>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [skippedMovies, setSkippedMovies] = useState<Set<number>>(new Set());

  const currentMovie = movies[currentMovieIndex];
  const hasMoreMovies = currentMovieIndex < movies.length - 1;

  useEffect(() => {
    loadMovies();
  }, []);

  useEffect(() => {
    if (currentMovie) {
      loadPartnerStatus(currentMovie.tmdb_id);
    }
  }, [currentMovie]);

  const loadPartnerStatus = async (tmdbId: number) => {
    try {
      const status = await movieInteractionService.getPartnerMovieStatus(tmdbId);
      if (status) {
        setPartnerStatuses((prev) => ({
          ...prev,
          [tmdbId]: status,
        }));
      }
    } catch (err) {
      console.error('Error loading partner status:', err);
    }
  };

  const loadMovies = async () => {
    setLoading(true);
    setError(null);

    try {
      const userInteractions = await movieInteractionService.getUserInteractions();
      const recentlySkipped = new Set(
        userInteractions
          .filter(i => i.interaction_type === 'skip' && isRecentSkip(i.created_at))
          .map(i => i.movie_tmdb_id)
      );
      setSkippedMovies(recentlySkipped);

      const moviesWithPlatforms: Movie[] = [];
      const pagesToFetch = 5;

      for (let page = currentPage; page < currentPage + pagesToFetch; page++) {
        const response = await tmdbService.getDiscoverMovies(page);

        for (const tmdbMovie of response.results) {
          if (recentlySkipped.has(tmdbMovie.id)) {
            continue;
          }

          try {
            const details = await tmdbService.getMovieDetails(tmdbMovie.id);
            const platforms = tmdbService.getStreamingProviders(details, 'MX');
            const movie = convertTMDBToMovie(tmdbMovie, platforms);
            moviesWithPlatforms.push(movie);

            if (moviesWithPlatforms.length >= 50) {
              break;
            }
          } catch (err) {
            console.error(`Error loading details for movie ${tmdbMovie.id}:`, err);
            const movie = convertTMDBToMovie(tmdbMovie);
            moviesWithPlatforms.push(movie);
          }
        }

        if (moviesWithPlatforms.length >= 50) {
          break;
        }
      }

      setMovies(moviesWithPlatforms);
      setCurrentPage(currentPage + pagesToFetch);
    } catch (err: any) {
      console.error('Error loading movies:', err);
      setError('Failed to load movies. Please check your API key and try again.');
    } finally {
      setLoading(false);
    }
  };

  const isRecentSkip = (createdAt: string): boolean => {
    const skipDate = new Date(createdAt);
    const now = new Date();
    const daysDiff = (now.getTime() - skipDate.getTime()) / (1000 * 60 * 60 * 24);
    return daysDiff < 30;
  };

  const handleVote = async (vote: 'like' | 'skip') => {
    if (!currentMovie) return;

    try {
      await movieInteractionService.saveVote(currentMovie.tmdb_id, vote);

      setVotes((prev) => ({
        ...prev,
        [currentMovie.id]: vote,
      }));

      if (vote === 'like') {
        const partnerStatus = partnerStatuses[currentMovie.tmdb_id];
        if (partnerStatus?.hasLiked) {
          setMatchedMovie(currentMovie);
        }
      }

      if (hasMoreMovies) {
        setCurrentMovieIndex((prev) => prev + 1);
      }
    } catch (err) {
      console.error('Error saving vote:', err);
    }
  };

  const handleWatchTonight = () => {
    if (matchedMovie) {
      setShowMemoryForm(matchedMovie);
      setMatchedMovie(null);
    }
  };

  const handleSaveAsPlan = () => {
    setMatchedMovie(null);
  };

  const handleMarkAsWatched = () => {
    if (matchedMovie) {
      setShowQuickWatchedModal(matchedMovie);
      setMatchedMovie(null);
    }
  };

  const handleQuickWatchedContinue = async (data: { rating?: number; comment: string }) => {
    if (!showQuickWatchedModal) return;

    try {
      await movieInteractionService.saveWatch(
        showQuickWatchedModal.tmdb_id,
        data.rating,
        data.comment || undefined
      );

      setWatchedMovies((prev) => ({
        ...prev,
        [showQuickWatchedModal.id]: data.rating,
      }));

      setShowQuickWatchedModal(null);

      if (hasMoreMovies) {
        setCurrentMovieIndex((prev) => prev + 1);
      }
    } catch (err) {
      console.error('Error saving watched movie:', err);
    }
  };

  const handleSaveMemory = (memory: any) => {
    console.log('Saving memory:', memory);
    setShowMemoryForm(null);
  };

  const handleMarkMovieAsWatched = async (movieId: string) => {
    const movie = movies.find(m => m.id === movieId);
    if (!movie) return;

    setShowQuickWatchedModal(movie);
  };

  const handleRateMovie = async (movieId: string, rating: number) => {
    const movie = movies.find(m => m.id === movieId);
    if (!movie) return;

    try {
      const existingWatch = await movieInteractionService.getUserWatch(movie.tmdb_id);

      if (existingWatch) {
        await movieInteractionService.updateRating(movie.tmdb_id, rating);
      } else {
        await movieInteractionService.saveWatch(movie.tmdb_id, rating);
      }

      setWatchedMovies((prev) => ({
        ...prev,
        [movieId]: rating,
      }));
    } catch (err) {
      console.error('Error rating movie:', err);
    }
  };

  const genreCompatibility = [
    { genre: 'Romance', percentage: 92 },
    { genre: 'Comedy', percentage: 78 },
    { genre: 'Action', percentage: 65 },
    { genre: 'Horror', percentage: 45 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 to-white pb-20">
      <div className="max-w-screen-xl mx-auto px-4 py-4">
        <div className="flex items-center gap-3 mb-5">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Film className="text-rose-500" size={24} />
              Descubrir Peliculas
            </h1>
            <p className="text-gray-500 text-sm mt-0.5">
              Desliza para encontrar su proxima pelicula
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            {loading ? (
              <div className="bg-white rounded-3xl shadow-lg p-12 text-center">
                <div className="w-16 h-16 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  Loading movies...
                </h3>
                <p className="text-gray-600">
                  Getting the best recommendations for you
                </p>
              </div>
            ) : error ? (
              <div className="bg-white rounded-3xl shadow-lg p-12 text-center">
                <div className="mb-4">
                  <Film size={64} className="text-red-300 mx-auto" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  Error loading movies
                </h3>
                <p className="text-gray-600 mb-6">
                  {error}
                </p>
                <button
                  onClick={loadMovies}
                  className="px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl font-semibold hover:from-pink-600 hover:to-rose-600 transition-colors"
                >
                  Try Again
                </button>
              </div>
            ) : currentMovie ? (
              <MovieCard
                movie={currentMovie}
                onLike={() => handleVote('like')}
                onSkip={() => handleVote('skip')}
                onDetails={() => alert('Movie details coming soon!')}
                onMarkAsWatched={() => handleMarkMovieAsWatched(currentMovie.id)}
                isWatched={currentMovie.id in watchedMovies}
                userRating={watchedMovies[currentMovie.id]}
                onRate={(rating) => handleRateMovie(currentMovie.id, rating)}
                partnerStatus={partnerStatuses[currentMovie.tmdb_id] ? {
                  hasLiked: partnerStatuses[currentMovie.tmdb_id].hasLiked,
                  hasWatched: partnerStatuses[currentMovie.tmdb_id].hasWatched,
                  rating: partnerStatuses[currentMovie.tmdb_id].rating,
                } : undefined}
              />
            ) : (
              <div className="bg-white rounded-3xl shadow-lg p-12 text-center">
                <div className="mb-4">
                  <Film size={64} className="text-gray-300 mx-auto" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  No more movies for now
                </h3>
                <p className="text-gray-600 mb-6">
                  Check back later for more recommendations!
                </p>
                <button
                  onClick={() => setCurrentMovieIndex(0)}
                  className="px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl font-semibold hover:from-pink-600 hover:to-rose-600 transition-colors"
                >
                  Start Over
                </button>
              </div>
            )}

            {!loading && !error && (
              <div className="mt-6 text-center">
                <p className="text-gray-500 text-sm">
                  {movies.length - currentMovieIndex} movies remaining
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <MovieCompatibility
              overallCompatibility={82}
              genreCompatibility={genreCompatibility}
            />
          </div>
        </div>
      </div>

      {matchedMovie && (
        <MovieMatchModal
          movie={matchedMovie}
          onClose={() => setMatchedMovie(null)}
          onWatchTonight={handleWatchTonight}
          onSaveAsPlan={handleSaveAsPlan}
          onMarkAsWatched={handleMarkAsWatched}
        />
      )}

      {showMemoryForm && (
        <MovieMemoryForm
          movie={showMemoryForm}
          onClose={() => setShowMemoryForm(null)}
          onSave={handleSaveMemory}
        />
      )}

      {showQuickWatchedModal && (
        <QuickWatchedModal
          movie={showQuickWatchedModal}
          onClose={() => setShowQuickWatchedModal(null)}
          onContinue={handleQuickWatchedContinue}
        />
      )}
    </div>
  );
}
