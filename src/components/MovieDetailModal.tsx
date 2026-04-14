import { useState, useEffect } from 'react';
import { X, Star, Calendar, Play, Info } from 'lucide-react';
import { tmdbService, TMDBMovieDetails } from '../services/tmdbService';
import MovieTrailerPlayer from './MovieTrailerPlayer';

interface MovieDetailModalProps {
  tmdbId: number;
  title: string;
  posterUrl: string | null;
  releaseYear: number | null;
  voteAverage: number | null;
  rank?: number;
  onClose: () => void;
}

export default function MovieDetailModal({
  tmdbId,
  title,
  posterUrl,
  releaseYear,
  voteAverage,
  rank,
  onClose,
}: MovieDetailModalProps) {
  const [details, setDetails] = useState<TMDBMovieDetails | null>(null);
  const [activeTab, setActiveTab] = useState<'trailer' | 'info'>('trailer');

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const data = await tmdbService.getMovieDetails(tmdbId);
        setDetails(data);
      } catch {
      }
    };
    fetchDetails();
  }, [tmdbId]);

  const posterFull = posterUrl ?? tmdbService.getPosterUrl(null);
  const backdropUrl = details?.backdrop_path ? tmdbService.getBackdropUrl(details.backdrop_path, 'w1280') : null;

  const genres = details?.genres?.map((g) => g.name) ?? [];
  const runtime = details?.runtime;
  const overview = details?.overview;
  const tagline = details?.tagline;

  const providers = details ? tmdbService.getStreamingProviders(details, 'MX') : [];

  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white w-full sm:max-w-lg sm:rounded-3xl overflow-hidden shadow-2xl max-h-[95dvh] flex flex-col">
        <div className="relative flex-shrink-0">
          <div className="flex border-b border-gray-100">
            <button
              onClick={() => setActiveTab('trailer')}
              className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-semibold transition-colors ${
                activeTab === 'trailer'
                  ? 'text-gray-900 border-b-2 border-gray-900'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Play size={15} />
              Tráiler
            </button>
            <button
              onClick={() => setActiveTab('info')}
              className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-semibold transition-colors ${
                activeTab === 'info'
                  ? 'text-gray-900 border-b-2 border-gray-900'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Info size={15} />
              Info
            </button>
          </div>
          <button
            onClick={onClose}
            className="absolute right-3 top-2 p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors z-10"
          >
            <X size={16} className="text-gray-600" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          {activeTab === 'trailer' && (
            <div>
              <MovieTrailerPlayer
                tmdbId={tmdbId}
                posterUrl={posterFull}
                title={title}
                height="h-72"
              />
              <div className="p-4">
                <div className="flex items-start gap-3">
                  {rank !== undefined && (
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                      <span className="text-sm font-bold text-amber-700">#{rank}</span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h2 className="text-lg font-bold text-gray-900 leading-tight">{title}</h2>
                    <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                      {releaseYear && (
                        <span className="flex items-center gap-1 text-sm text-gray-500">
                          <Calendar size={13} />
                          {releaseYear}
                        </span>
                      )}
                      {voteAverage !== null && voteAverage > 0 && (
                        <span className="flex items-center gap-1 text-sm font-semibold text-amber-600">
                          <Star size={13} className="fill-amber-400 text-amber-400" />
                          {voteAverage.toFixed(1)}
                        </span>
                      )}
                      {runtime && (
                        <span className="text-sm text-gray-500">{runtime} min</span>
                      )}
                    </div>
                  </div>
                </div>
                {genres.length > 0 && (
                  <div className="flex gap-1.5 flex-wrap mt-3">
                    {genres.map((g) => (
                      <span key={g} className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-medium">
                        {g}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'info' && (
            <div>
              <div
                className="h-44 bg-gray-200 relative overflow-hidden"
                style={backdropUrl ? { backgroundImage: `url(${backdropUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 flex items-end gap-3">
                  {posterUrl && (
                    <img
                      src={posterUrl}
                      alt={title}
                      className="w-16 h-24 rounded-xl object-cover shadow-lg flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0 pb-1">
                    {rank !== undefined && (
                      <span className="inline-block text-xs font-bold text-amber-400 bg-black/40 px-2 py-0.5 rounded-full mb-1">
                        #{rank} en la lista
                      </span>
                    )}
                    <h2 className="text-white font-bold text-base leading-tight line-clamp-2">{title}</h2>
                    {tagline && (
                      <p className="text-white/60 text-xs mt-0.5 italic line-clamp-1">{tagline}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-4">
                <div className="flex items-center gap-4 flex-wrap">
                  {releaseYear && (
                    <div className="flex items-center gap-1.5 text-sm text-gray-600">
                      <Calendar size={14} className="text-gray-400" />
                      {releaseYear}
                    </div>
                  )}
                  {voteAverage !== null && voteAverage > 0 && (
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-amber-600">
                      <Star size={14} className="fill-amber-400 text-amber-400" />
                      {voteAverage.toFixed(1)} / 10
                    </div>
                  )}
                  {runtime && (
                    <div className="text-sm text-gray-600">{runtime} min</div>
                  )}
                </div>

                {genres.length > 0 && (
                  <div className="flex gap-1.5 flex-wrap">
                    {genres.map((g) => (
                      <span key={g} className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-medium">
                        {g}
                      </span>
                    ))}
                  </div>
                )}

                {overview && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 mb-1.5">Sinopsis</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{overview}</p>
                  </div>
                )}

                {providers.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 mb-1.5">Disponible en</h3>
                    <div className="flex gap-2 flex-wrap">
                      {providers.map((p) => (
                        <span key={p} className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full font-medium">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
