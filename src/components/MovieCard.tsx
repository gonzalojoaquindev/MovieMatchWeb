import { useState } from 'react';
import { ThumbsUp, ThumbsDown, Info, Eye, Check, Heart, Star, Tv } from 'lucide-react';
import { Movie } from '../types/movie';
import StarRating from './StarRating';
import AddToListModal from './AddToListModal';
import MovieTrailerPlayer from './MovieTrailerPlayer';

const PLATFORM_LOGOS: Record<string, string> = {
  'Netflix': 'https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg',
  'Disney+': 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Disney%2B_logo.svg',
  'Disney Plus': 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Disney%2B_logo.svg',
  'HBO Max': 'https://upload.wikimedia.org/wikipedia/commons/1/18/HBO_Max_Logo.svg',
  'Max': 'https://upload.wikimedia.org/wikipedia/commons/1/18/HBO_Max_Logo.svg',
  'Amazon Prime Video': 'https://upload.wikimedia.org/wikipedia/commons/f/f1/Prime_Video.svg',
  'Prime Video': 'https://upload.wikimedia.org/wikipedia/commons/f/f1/Prime_Video.svg',
  'Apple TV+': 'https://upload.wikimedia.org/wikipedia/commons/2/28/Apple_TV_Plus_Logo.svg',
  'Apple TV Plus': 'https://upload.wikimedia.org/wikipedia/commons/2/28/Apple_TV_Plus_Logo.svg',
  'Hulu': 'https://upload.wikimedia.org/wikipedia/commons/e/e4/Hulu_Logo.svg',
  'Paramount+': 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Paramount_Plus_logo.svg',
  'Peacock': 'https://upload.wikimedia.org/wikipedia/commons/d/d3/NBCUniversal_Peacock_Logo.svg',
  'Crunchyroll': 'https://upload.wikimedia.org/wikipedia/commons/0/08/Crunchyroll_Logo.svg',
};

function PlatformBadge({ platform }: { platform: string }) {
  const logoUrl = PLATFORM_LOGOS[platform];
  return (
    <div className="flex items-center gap-1.5 bg-white rounded-lg px-2 py-1 shadow-sm">
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={platform}
          className="h-4 w-auto object-contain"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
        />
      ) : (
        <Tv size={12} className="text-gray-600" />
      )}
      {!logoUrl && <span className="text-xs font-semibold text-gray-700">{platform}</span>}
    </div>
  );
}

interface PartnerStatus {
  hasLiked: boolean;
  hasWatched: boolean;
  rating?: number;
}

interface MovieCardProps {
  movie: Movie;
  onLike: () => void;
  onSkip: () => void;
  onDetails: () => void;
  onMarkAsWatched?: () => void;
  isWatched?: boolean;
  userRating?: number;
  onRate?: (rating: number) => void;
  partnerStatus?: PartnerStatus;
}

export default function MovieCard({
  movie,
  onLike,
  onSkip,
  onDetails,
  onMarkAsWatched,
  isWatched = false,
  userRating,
  onRate,
  partnerStatus
}: MovieCardProps) {
  const [showListModal, setShowListModal] = useState(false);

  const handleLike = () => {
    onLike();
    setShowListModal(true);
  };

  return (
    <>
      <AddToListModal
        isOpen={showListModal}
        onClose={() => setShowListModal(false)}
        movieId={movie.id}
        movieTitle={movie.title}
        movieTmdbId={movie.tmdb_id}
      />
      <div className="relative w-full max-w-md mx-auto">
      <div className={`relative rounded-3xl shadow-2xl overflow-hidden ${isWatched ? 'ring-2 ring-purple-300' : ''}`}>
        <div className="relative h-[580px]">
          {movie.poster_url ? (
            <MovieTrailerPlayer
              tmdbId={movie.tmdb_id}
              posterUrl={movie.poster_url}
              title={movie.title}
              height="h-[580px]"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
              <span className="text-gray-500 text-lg">No poster available</span>
            </div>
          )}

          <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/60 to-transparent p-3">
            {movie.streaming_platforms && movie.streaming_platforms.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {movie.streaming_platforms.slice(0, 3).map((platform, index) => (
                  <PlatformBadge key={index} platform={platform} />
                ))}
              </div>
            )}
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h2 className="text-xl font-bold text-white mb-0.5 drop-shadow-lg">{movie.title}</h2>
                {movie.release_year && (
                  <p className="text-white/90 text-xs drop-shadow-md">{movie.release_year}</p>
                )}
              </div>
              <div className="flex flex-col gap-2">
                {isWatched && (
                  <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg">
                    <Check size={14} />
                    <span>Watched</span>
                  </div>
                )}
                {partnerStatus?.hasLiked && (
                  <div className="bg-pink-600 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg">
                    <Heart size={14} fill="white" />
                    <span>Partner liked</span>
                  </div>
                )}
                {partnerStatus?.hasWatched && (
                  <div className="bg-green-600 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg">
                    <Eye size={14} />
                    <span>Partner watched</span>
                    {partnerStatus.rating && (
                      <span className="flex items-center gap-0.5">
                        <Star size={12} fill="white" />
                        {partnerStatus.rating}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 via-black/85 to-transparent backdrop-blur-sm p-4">
            {movie.genres && movie.genres.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {movie.genres.slice(0, 3).map((genre, index) => (
                  <span
                    key={index}
                    className="px-2 py-0.5 bg-white/20 backdrop-blur-md text-white rounded-full text-xs font-medium border border-white/30"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )}

            {movie.overview && (
              <p className="text-white/90 text-xs mb-3 line-clamp-2 drop-shadow-md">
                {movie.overview}
              </p>
            )}

            {isWatched ? (
              <div className="bg-white/15 backdrop-blur-md rounded-xl p-3 border border-white/30">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Check size={14} className="text-purple-300" />
                    <span className="text-xs font-semibold text-white">Watched</span>
                  </div>
                  {userRating !== undefined && (
                    <span className="text-xs text-purple-300 font-medium">Your rating</span>
                  )}
                </div>
                <div className="flex justify-center">
                  <StarRating
                    rating={userRating}
                    onRate={onRate}
                    readonly={!onRate}
                    size="sm"
                  />
                </div>
                {userRating === undefined && onRate && (
                  <p className="text-xs text-center text-white/70 mt-1">Rate this movie</p>
                )}
              </div>
            ) : (
              <>
                {onMarkAsWatched && (
                  <button
                    onClick={onMarkAsWatched}
                    className="w-full flex items-center justify-center gap-2 py-2 mb-2 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white rounded-xl transition-colors text-sm font-semibold border border-white/30"
                  >
                    <Eye size={16} />
                    <span>Mark as Watched</span>
                  </button>
                )}
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={onSkip}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white rounded-xl transition-colors text-sm font-semibold border border-white/30"
                  >
                    <ThumbsDown size={18} />
                    <span>Skip</span>
                  </button>
                  <button
                    onClick={onDetails}
                    className="p-3 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white rounded-xl transition-colors border border-white/30"
                  >
                    <Info size={18} />
                  </button>
                  <button
                    onClick={handleLike}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-xl transition-colors text-sm font-semibold shadow-lg"
                  >
                    <ThumbsUp size={18} />
                    <span>Like</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
