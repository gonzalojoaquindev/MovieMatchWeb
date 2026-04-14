import { useState } from 'react';
import { X, Star } from 'lucide-react';
import { Movie } from '../types/movie';

interface QuickWatchedModalProps {
  movie: Movie;
  onClose: () => void;
  onContinue: (data: { rating?: number; comment: string }) => void;
}

export default function QuickWatchedModal({
  movie,
  onClose,
  onContinue,
}: QuickWatchedModalProps) {
  const [rating, setRating] = useState<number | undefined>();
  const [comment, setComment] = useState('');

  const handleContinue = () => {
    onContinue({ rating, comment });
  };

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

          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-8 text-center">
            <h2 className="text-2xl font-bold text-white mb-2">
              Mark as Watched
            </h2>
            <p className="text-white/90 text-sm">
              Rate and share your thoughts
            </p>
          </div>

          <div className="p-6">
            <div className="flex items-start gap-4 mb-6">
              {movie.poster_url ? (
                <img
                  src={movie.poster_url}
                  alt={movie.title}
                  className="w-20 h-30 object-cover rounded-lg shadow-md"
                />
              ) : (
                <div className="w-20 h-30 bg-gray-200 rounded-lg" />
              )}
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-800 mb-1">
                  {movie.title}
                </h3>
                {movie.release_year && (
                  <p className="text-gray-500 text-sm">{movie.release_year}</p>
                )}
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Rating
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        size={32}
                        className={
                          rating && star <= rating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comment (optional)
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="What did you think about this movie?"
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleContinue}
                className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl transition-colors font-semibold shadow-lg"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
