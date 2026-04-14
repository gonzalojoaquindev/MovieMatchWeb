import { useState } from 'react';
import { X, Upload, Star } from 'lucide-react';
import { Movie } from '../types/movie';

interface MovieMemoryFormProps {
  movie: Movie;
  onClose: () => void;
  onSave: (memory: {
    location: string;
    watch_date: string;
    photo_url?: string;
    rating_user1?: number;
    rating_user2?: number;
    comments: string;
  }) => void;
}

export default function MovieMemoryForm({
  movie,
  onClose,
  onSave,
}: MovieMemoryFormProps) {
  const [location, setLocation] = useState('');
  const [watchDate, setWatchDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [photoUrl, setPhotoUrl] = useState('');
  const [ratingUser1, setRatingUser1] = useState<number | undefined>();
  const [ratingUser2, setRatingUser2] = useState<number | undefined>();
  const [comments, setComments] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      location,
      watch_date: watchDate,
      photo_url: photoUrl || undefined,
      rating_user1: ratingUser1,
      rating_user2: ratingUser2,
      comments,
    });
  };

  const StarRating = ({
    rating,
    onRate,
    label,
  }: {
    rating: number | undefined;
    onRate: (rating: number) => void;
    label: string;
  }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onRate(star)}
            className="transition-transform hover:scale-110"
          >
            <Star
              size={28}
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
  );

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full my-8 shadow-2xl">
        <div className="sticky top-0 bg-gradient-to-r from-pink-500 to-rose-500 p-6 rounded-t-3xl flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">Create Movie Memory</h2>
          <button
            onClick={onClose}
            className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
          >
            <X size={20} className="text-white" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="flex items-center gap-4 pb-6 border-b">
            {movie.poster_url && (
              <img
                src={movie.poster_url}
                alt={movie.title}
                className="w-16 h-24 object-cover rounded-lg"
              />
            )}
            <div>
              <h3 className="font-bold text-lg text-gray-800">{movie.title}</h3>
              {movie.release_year && (
                <p className="text-gray-500 text-sm">{movie.release_year}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Watch Date
            </label>
            <input
              type="date"
              value={watchDate}
              onChange={(e) => setWatchDate(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Home, Cinema, Park"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Photo URL (optional)
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
              />
              <button
                type="button"
                className="px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
              >
                <Upload size={20} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <StarRating
              rating={ratingUser1}
              onRate={setRatingUser1}
              label="Your Rating"
            />
            <StarRating
              rating={ratingUser2}
              onRate={setRatingUser2}
              label="Partner's Rating"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Comments
            </label>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Share your thoughts about the movie..."
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent resize-none"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-xl transition-colors font-semibold shadow-lg"
            >
              Save Memory
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
