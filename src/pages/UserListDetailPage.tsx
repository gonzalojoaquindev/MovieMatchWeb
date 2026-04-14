import { useState, useEffect } from 'react';
import { ArrowLeft, Eye, Heart, Film, Loader2, Star, Check, Trash2, List, Info, Play } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { tmdbService } from '../services/tmdbService';
import { movieInteractionService } from '../services/movieInteractionService';
import { useAuth } from '../contexts/AuthContext';
import WatchRatingModal from '../components/WatchRatingModal';
import MovieDetailModal from '../components/MovieDetailModal';

interface MovieList {
  id: string;
  name: string;
  description: string;
}

interface WatchData {
  rating?: number;
  comment?: string;
}

interface StreamingProvider {
  name: string;
  logo_path: string;
  provider_id: number;
}

interface ListMovieData {
  itemId: string;
  tmdb_id: number;
  title: string;
  poster_url: string | null;
  release_year: number | null;
  vote_average: number | null;
  providers?: StreamingProvider[];
}

interface UserListDetailPageProps {
  list: MovieList;
  onBack: () => void;
  onListChanged: () => void;
}

function Avatar({ name, avatarUrl, size = 20 }: { name: string; avatarUrl?: string; size?: number }) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className="rounded-full object-cover border-2 border-white shadow-sm flex-shrink-0"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className="rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center border-2 border-white shadow-sm flex-shrink-0"
      style={{ width: size, height: size }}
    >
      <span className="text-white font-bold" style={{ fontSize: size * 0.4 }}>
        {name.charAt(0).toUpperCase()}
      </span>
    </div>
  );
}

export default function UserListDetailPage({ list, onBack, onListChanged }: UserListDetailPageProps) {
  const { profile, partnerProfile } = useAuth();
  const [movies, setMovies] = useState<ListMovieData[]>([]);
  const [loading, setLoading] = useState(true);

  const [userWatched, setUserWatched] = useState<Map<number, WatchData>>(new Map());
  const [userLiked, setUserLiked] = useState<Set<number>>(new Set());
  const [partnerWatched, setPartnerWatched] = useState<Map<number, WatchData>>(new Map());
  const [partnerLiked, setPartnerLiked] = useState<Set<number>>(new Set());

  const [ratingModal, setRatingModal] = useState<ListMovieData | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [detailModal, setDetailModal] = useState<ListMovieData | null>(null);

  useEffect(() => {
    loadMovies();
    loadInteractions();
  }, [list.id]);

  const loadMovies = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('movie_list_items')
        .select('id, movie_tmdb_id, added_at')
        .eq('list_id', list.id)
        .order('added_at', { ascending: false });

      if (error) throw error;

      const enriched = await Promise.all(
        (data || []).map(async (item) => {
          try {
            const details = await tmdbService.getMovieDetails(item.movie_tmdb_id);
            const providers = tmdbService.getStreamingProvidersWithLogos(details, 'MX');
            return {
              itemId: item.id,
              tmdb_id: item.movie_tmdb_id,
              title: details.title,
              poster_url: details.poster_path ? tmdbService.getPosterUrl(details.poster_path, 'w342') : null,
              release_year: details.release_date ? new Date(details.release_date).getFullYear() : null,
              vote_average: details.vote_average ?? null,
              providers,
            } as ListMovieData;
          } catch {
            return {
              itemId: item.id,
              tmdb_id: item.movie_tmdb_id,
              title: 'Película desconocida',
              poster_url: null,
              release_year: null,
              vote_average: null,
            } as ListMovieData;
          }
        })
      );
      setMovies(enriched);
    } finally {
      setLoading(false);
    }
  };

  const loadInteractions = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const partnerId = await movieInteractionService.getPartnerId();

    const [watchesRes, votesRes, partnerWatchesRes, partnerVotesRes] = await Promise.all([
      supabase.from('user_movie_watches').select('movie_tmdb_id, rating, comment').eq('user_id', user.id),
      supabase.from('user_movie_votes').select('movie_tmdb_id').eq('user_id', user.id).eq('vote_type', 'like'),
      partnerId
        ? supabase.from('user_movie_watches').select('movie_tmdb_id, rating, comment').eq('user_id', partnerId)
        : Promise.resolve({ data: [] }),
      partnerId
        ? supabase.from('user_movie_votes').select('movie_tmdb_id').eq('user_id', partnerId).eq('vote_type', 'like')
        : Promise.resolve({ data: [] }),
    ]);

    const watchMap = new Map<number, WatchData>();
    (watchesRes.data || []).forEach((w) => watchMap.set(w.movie_tmdb_id, { rating: w.rating, comment: w.comment }));
    setUserWatched(watchMap);

    setUserLiked(new Set((votesRes.data || []).map((v) => v.movie_tmdb_id)));

    const partnerWatchMap = new Map<number, WatchData>();
    (partnerWatchesRes.data || []).forEach((w) => partnerWatchMap.set(w.movie_tmdb_id, { rating: w.rating, comment: w.comment }));
    setPartnerWatched(partnerWatchMap);

    setPartnerLiked(new Set((partnerVotesRes.data || []).map((v) => v.movie_tmdb_id)));
  };

  const handleWatchClick = (movie: ListMovieData) => {
    setRatingModal(movie);
  };

  const handleSaveWatch = async (rating: number | undefined, comment: string) => {
    if (!ratingModal) return;
    const tmdbId = ratingModal.tmdb_id;
    setRatingModal(null);
    setActionLoading(tmdbId);
    try {
      await movieInteractionService.saveWatch(tmdbId, rating, comment);
      setUserWatched((prev) => {
        const next = new Map(prev);
        next.set(tmdbId, { rating, comment });
        return next;
      });
    } catch (err) {
      console.error('Error saving watch:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnwatch = async (tmdbId: number) => {
    setActionLoading(tmdbId);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('user_movie_watches').delete().eq('user_id', user.id).eq('movie_tmdb_id', tmdbId);
        setUserWatched((prev) => { const next = new Map(prev); next.delete(tmdbId); return next; });
      }
    } catch (err) {
      console.error('Error removing watch:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const toggleLiked = async (tmdbId: number) => {
    setActionLoading(tmdbId);
    try {
      const alreadyLiked = userLiked.has(tmdbId);
      if (alreadyLiked) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await supabase.from('user_movie_votes').delete().eq('user_id', user.id).eq('movie_tmdb_id', tmdbId);
          setUserLiked((prev) => { const s = new Set(prev); s.delete(tmdbId); return s; });
        }
      } else {
        await movieInteractionService.saveVote(tmdbId, 'like');
        setUserLiked((prev) => new Set(prev).add(tmdbId));
      }
    } catch (err) {
      console.error('Error toggling liked:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const removeFromList = async (itemId: string) => {
    try {
      await supabase.from('movie_list_items').delete().eq('id', itemId);
      setMovies((prev) => prev.filter((m) => m.itemId !== itemId));
      onListChanged();
    } catch (err) {
      console.error('Error removing from list:', err);
    }
  };

  const watchedCount = movies.filter((m) => userWatched.has(m.tmdb_id)).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50 pb-24">
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft size={20} className="text-gray-700" />
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <List size={18} className="text-rose-400 flex-shrink-0" />
              <h1 className="text-xl font-bold text-gray-900 truncate">{list.name}</h1>
            </div>
            {!loading && (
              <p className="text-xs text-gray-500 mt-0.5 pl-6">
                {watchedCount} de {movies.length} vistas
              </p>
            )}
          </div>
        </div>

        {!loading && movies.length > 0 && (
          <div className="max-w-4xl mx-auto px-4 pb-3">
            <div className="w-full bg-gray-100 rounded-full h-1.5">
              <div
                className="bg-gradient-to-r from-rose-400 to-pink-500 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${movies.length > 0 ? (watchedCount / movies.length) * 100 : 0}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="max-w-4xl mx-auto px-4 pt-6">
        {list.description && (
          <p className="text-sm text-gray-600 mb-6 bg-white rounded-xl px-4 py-3 shadow-sm border border-gray-100">
            {list.description}
          </p>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 size={32} className="text-rose-400 animate-spin" />
            <p className="text-gray-500 text-sm">Cargando películas...</p>
          </div>
        ) : movies.length === 0 ? (
          <div className="text-center py-20">
            <Film size={48} className="text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">Esta lista está vacía</p>
            <p className="text-sm text-gray-400 mt-1">Añade películas desde la sección de películas</p>
          </div>
        ) : (
          <div className="space-y-3">
            {movies.map((movie) => {
              const isWatched = userWatched.has(movie.tmdb_id);
              const isLiked = userLiked.has(movie.tmdb_id);
              const isPartnerWatched = partnerWatched.has(movie.tmdb_id);
              const isPartnerLiked = partnerLiked.has(movie.tmdb_id);
              const bothLiked = isLiked && isPartnerLiked;
              const bothWatched = isWatched && isPartnerWatched;
              const watchInfo = userWatched.get(movie.tmdb_id);
              const partnerWatchInfo = partnerWatched.get(movie.tmdb_id);
              const isLoading = actionLoading === movie.tmdb_id;

              let borderClass = 'border-gray-100';
              if (bothWatched) borderClass = 'border-emerald-300';
              else if (isWatched) borderClass = 'border-emerald-200';
              if (bothLiked) borderClass = 'border-rose-400 border-2';

              return (
                <div
                  key={movie.tmdb_id}
                  className={`flex items-center gap-3 bg-white rounded-2xl shadow-sm border transition-all duration-200 p-3 group ${borderClass} ${
                    isWatched ? 'bg-emerald-50/30' : ''
                  } ${bothLiked ? 'bg-rose-50/20' : ''}`}
                >
                  <button
                    onClick={() => setDetailModal(movie)}
                    className="flex-shrink-0 rounded-lg overflow-hidden bg-gray-200 relative group"
                    style={{ width: 48, height: 72 }}
                    title="Ver tráiler / info"
                  >
                    {movie.poster_url ? (
                      <img src={movie.poster_url} alt={movie.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Film size={18} className="text-gray-400" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Play size={16} className="text-white fill-white" />
                    </div>
                  </button>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 text-sm leading-tight line-clamp-2">{movie.title}</h3>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      {movie.release_year && (
                        <span className="text-xs text-gray-400">{movie.release_year}</span>
                      )}
                      {movie.vote_average !== null && movie.vote_average > 0 && (
                        <span className="text-xs font-medium text-amber-600 bg-amber-50 px-1 py-0.5 rounded">
                          {movie.vote_average.toFixed(1)}
                        </span>
                      )}
                    </div>

                    {movie.providers && movie.providers.length > 0 && (
                      <div className="flex items-center gap-1 mt-1.5">
                        {movie.providers.slice(0, 4).map((provider) => (
                          <img
                            key={provider.provider_id}
                            src={tmdbService.getProviderLogoUrl(provider.logo_path, 'w45')}
                            alt={provider.name}
                            title={provider.name}
                            className="w-5 h-5 rounded-md object-cover shadow-sm border border-gray-100"
                          />
                        ))}
                        {movie.providers.length > 4 && (
                          <span className="text-xs text-gray-400">+{movie.providers.length - 4}</span>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      {isWatched && profile && (
                        <div className="flex items-center gap-1">
                          <Avatar name={profile.name} avatarUrl={profile.avatar_url} size={18} />
                          {watchInfo?.rating !== undefined && (
                            <span className="text-xs font-semibold text-emerald-700 flex items-center gap-0.5">
                              <Star size={10} className="fill-amber-400 text-amber-400" />
                              {watchInfo.rating}
                            </span>
                          )}
                          {!watchInfo?.rating && <Check size={10} className="text-emerald-600" />}
                        </div>
                      )}
                      {isPartnerWatched && partnerProfile && (
                        <div className="flex items-center gap-1">
                          <Avatar name={partnerProfile.name} avatarUrl={partnerProfile.avatar_url} size={18} />
                          {partnerWatchInfo?.rating !== undefined && (
                            <span className="text-xs font-semibold text-emerald-700 flex items-center gap-0.5">
                              <Star size={10} className="fill-amber-400 text-amber-400" />
                              {partnerWatchInfo.rating}
                            </span>
                          )}
                          {!partnerWatchInfo?.rating && <Check size={10} className="text-emerald-600" />}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex-shrink-0 flex flex-col items-end gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setDetailModal(movie)}
                        className="p-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-all"
                        title="Ver tráiler / info"
                      >
                        <Info size={14} />
                      </button>

                      <button
                        onClick={() => removeFromList(movie.itemId)}
                        className="p-1.5 rounded-lg bg-gray-50 hover:bg-red-50 text-gray-300 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100"
                        title="Eliminar de la lista"
                      >
                        <Trash2 size={13} />
                      </button>

                      {isPartnerLiked && partnerProfile && (
                        <div className="flex items-center gap-0.5">
                          <Avatar name={partnerProfile.name} avatarUrl={partnerProfile.avatar_url} size={22} />
                          <Heart size={10} className="fill-rose-500 text-rose-500" />
                        </div>
                      )}

                      <button
                        onClick={() => toggleLiked(movie.tmdb_id)}
                        disabled={isLoading}
                        className={`p-2 rounded-xl transition-all duration-200 ${
                          isLiked
                            ? 'bg-rose-500 text-white shadow-md shadow-rose-200'
                            : 'bg-gray-100 text-gray-400 hover:bg-rose-50 hover:text-rose-400'
                        }`}
                        title={isLiked ? 'Quitar me gusta' : 'Me gusta'}
                      >
                        <Heart size={15} className={isLiked ? 'fill-white' : ''} />
                      </button>

                      <button
                        onClick={() => isWatched ? handleUnwatch(movie.tmdb_id) : handleWatchClick(movie)}
                        disabled={isLoading}
                        className={`p-2 rounded-xl transition-all duration-200 ${
                          isWatched
                            ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
                            : 'bg-gray-100 text-gray-400 hover:bg-emerald-50 hover:text-emerald-500'
                        }`}
                        title={isWatched ? 'Quitar como vista' : 'Marcar como vista'}
                      >
                        {isLoading ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Eye size={15} />
                        )}
                      </button>
                    </div>

                    {isWatched && (
                      <button
                        onClick={() => handleWatchClick(movie)}
                        className="text-xs text-emerald-600 font-medium hover:underline"
                      >
                        {watchInfo?.rating ? `${watchInfo.rating}/10` : 'Puntuar'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {ratingModal && (
        <WatchRatingModal
          title={ratingModal.title}
          posterUrl={ratingModal.poster_url}
          releaseYear={ratingModal.release_year}
          existingRating={userWatched.get(ratingModal.tmdb_id)?.rating}
          existingComment={userWatched.get(ratingModal.tmdb_id)?.comment}
          onClose={() => setRatingModal(null)}
          onSave={handleSaveWatch}
        />
      )}

      {detailModal && (
        <MovieDetailModal
          tmdbId={detailModal.tmdb_id}
          title={detailModal.title}
          posterUrl={detailModal.poster_url}
          releaseYear={detailModal.release_year}
          voteAverage={detailModal.vote_average}
          onClose={() => setDetailModal(null)}
        />
      )}
    </div>
  );
}
