import { MovieWithRating } from '../types/movie';
import StarRating from './StarRating';
import UserAvatar from './UserAvatar';

interface WatchedMovieCardProps {
  movie: MovieWithRating;
}

export default function WatchedMovieCard({ movie }: WatchedMovieCardProps) {
  const user1Rating = movie.ratings?.user1_rating;
  const user2Rating = movie.ratings?.user2_rating;

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300">
      <div className="relative h-56">
        {movie.poster_url ? (
          <img
            src={movie.poster_url}
            alt={movie.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
            <span className="text-gray-500">No poster</span>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="text-lg font-bold text-gray-800 mb-1 line-clamp-2">
          {movie.title}
        </h3>
        {movie.release_year && (
          <p className="text-gray-500 text-xs mb-4">{movie.release_year}</p>
        )}

        <div className="space-y-3 bg-gray-50 rounded-xl p-3">
          {user1Rating !== undefined ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserAvatar initials="U1" size="sm" color="rose" />
                <span className="text-xs font-medium text-gray-600">You</span>
              </div>
              <StarRating rating={user1Rating} readonly size="sm" />
            </div>
          ) : (
            <div className="text-xs text-gray-500 py-1">Not rated yet</div>
          )}

          {user2Rating !== undefined ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserAvatar initials="U2" size="sm" color="blue" />
                <span className="text-xs font-medium text-gray-600">Partner</span>
              </div>
              <StarRating rating={user2Rating} readonly size="sm" />
            </div>
          ) : (
            <div className="text-xs text-gray-500 py-1">Partner not rated yet</div>
          )}
        </div>

        {movie.comment && (
          <div className="mt-3 p-3 bg-emerald-50 border border-emerald-100 rounded-xl">
            <p className="text-xs font-medium text-emerald-800 mb-1">Your thoughts</p>
            <p className="text-xs text-gray-700 italic line-clamp-3">{movie.comment}</p>
          </div>
        )}
      </div>
    </div>
  );
}
