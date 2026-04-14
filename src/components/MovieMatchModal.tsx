import { X, Heart, Calendar, Bookmark, Eye } from 'lucide-react';
import { Movie } from '../types/movie';

interface MovieMatchModalProps {
  movie: Movie;
  onClose: () => void;
  onWatchTonight: () => void;
  onSaveAsPlan: () => void;
  onMarkAsWatched?: () => void;
}

export default function MovieMatchModal({
  movie,
  onClose,
  onWatchTonight,
  onSaveAsPlan,
  onMarkAsWatched,
}: MovieMatchModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl animate-[scale-in_0.3s_ease-out]">
        <div className="relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/90 rounded-full hover:bg-white transition-colors z-10"
          >
            <X size={20} />
          </button>

          <div className="bg-gradient-to-br from-pink-500 to-rose-600 p-8 text-center">
            <div className="mb-4 flex justify-center">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <Heart size={40} className="text-white fill-white" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">
              It's a Movie Match!
            </h2>
            <p className="text-white/90">
              You both want to watch this movie!
            </p>
          </div>

          <div className="p-6">
            <div className="flex items-start gap-4 mb-6">
              {movie.poster_url ? (
                <img
                  src={movie.poster_url}
                  alt={movie.title}
                  className="w-24 h-36 object-cover rounded-lg shadow-md"
                />
              ) : (
                <div className="w-24 h-36 bg-gray-200 rounded-lg" />
              )}
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-1">
                  {movie.title}
                </h3>
                {movie.release_year && (
                  <p className="text-gray-500 text-sm mb-2">{movie.release_year}</p>
                )}
                {movie.genres && movie.genres.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {movie.genres.slice(0, 3).map((genre, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-rose-100 text-rose-700 rounded-full text-xs"
                      >
                        {genre}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={onWatchTonight}
                className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-2xl transition-colors font-semibold shadow-lg"
              >
                <Calendar size={20} />
                <span>Watch Tonight</span>
              </button>
              {onMarkAsWatched && (
                <button
                  onClick={onMarkAsWatched}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-2xl transition-colors font-semibold"
                >
                  <Eye size={20} />
                  <span>Mark as Watched</span>
                </button>
              )}
              <button
                onClick={onSaveAsPlan}
                className="w-full flex items-center justify-center gap-2 py-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-2xl transition-colors font-semibold"
              >
                <Bookmark size={20} />
                <span>Save as Plan</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
