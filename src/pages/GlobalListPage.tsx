import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Trophy, Eye, Heart, Check, Film, Loader2, ExternalLink, Star, Play, Info, ChevronLeft, ChevronRight } from 'lucide-react';
import { Movie } from '../types/movie';
import MovieCard from '../components/MovieCard';
import WatchRatingModal from '../components/WatchRatingModal';
import MovieDetailModal from '../components/MovieDetailModal';
import { supabase } from '../lib/supabase';
import { tmdbService } from '../services/tmdbService';
import { movieInteractionService } from '../services/movieInteractionService';
import { useAuth } from '../contexts/AuthContext';

interface GlobalList {
  id: string;
  name: string;
  description: string;
  source_url: string;
}

interface GlobalListItem {
  id: string;
  movie_tmdb_id: number;
  rank: number;
}

interface WatchData {
  rating?: number;
  comment?: string;
}

interface MovieData {
  tmdb_id: number;
  rank: number;
  title: string;
  poster_url: string | null;
  release_year: number | null;
  vote_average: number | null;
}

interface GlobalListPageProps {
  listId: string;
  onBack: () => void;
}

const BATCH_SIZE = 20;

function Avatar({ name, avatarUrl, size = 20 }: { name: string; avatarUrl?: string; size?: number }) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className="rounded-full object-cover border-2 border-white shadow-sm"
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

function DiscoveryView({
  movies,
  totalCount,
  onLoadMore,
  hasMore,
  loadingMore,
  onClose,
  listName,
  userWatched,
  userLiked,
  partnerWatched,
  partnerLiked,
  onWatchClick,
  onUnwatch,
  onToggleLiked,
  actionLoading,
  partnerProfile,
}: {
  movies: MovieData[];
  totalCount: number;
  onLoadMore: () => void;
  hasMore: boolean;
  loadingMore: boolean;
  onClose: () => void;
  listName: string;
  userWatched: Map<number, WatchData>;
  userLiked: Set<number>;
  partnerWatched: Map<number, WatchData>;
  partnerLiked: Set<number>;
  onWatchClick: (m: MovieData) => void;
  onUnwatch: (id: number) => void;
  onToggleLiked: (id: number) => void;
  actionLoading: number | null;
  profile: { name: string; avatar_url?: string } | null;
  partnerProfile: { name: string; avatar_url?: string } | null;
}) {
  const sorted = [...movies].sort((a, b) => b.rank - a.rank);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!loadingMore && sorted.length > 0 && idx >= sorted.length) {
      setIdx(sorted.length - 1);
    }
  }, [movies.length]);

  const movie = sorted[idx];
  if (!movie) return null;

  const canPrev = idx > 0;
  const canNext = idx < sorted.length - 1 || hasMore;

  const handleNext = () => {
    if (idx < sorted.length - 1) {
      setIdx(idx + 1);
    } else if (hasMore && !loadingMore) {
      onLoadMore();
    }
  };

  const isWatched = userWatched.has(movie.tmdb_id);
  const isLiked = userLiked.has(movie.tmdb_id);
  const watchInfo = userWatched.get(movie.tmdb_id);

  const movieAsMovie: Movie = {
    id: movie.tmdb_id.toString(),
    tmdb_id: movie.tmdb_id,
    title: movie.title,
    poster_url: movie.poster_url ?? tmdbService.getPosterUrl(null),
    overview: '',
    genres: [],
    release_year: movie.release_year ?? 0,
    vote_average: movie.vote_average ?? undefined,
  };

  const partnerStatus = {
    hasLiked: partnerLiked.has(movie.tmdb_id),
    hasWatched: partnerWatched.has(movie.tmdb_id),
    rating: partnerWatched.get(movie.tmdb_id)?.rating,
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 to-white pb-20">
      <div className="max-w-screen-xl mx-auto px-4 py-4">
        <div className="flex items-center gap-3 mb-5">
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-800">{listName}</h1>
            <p className="text-gray-500 text-sm">
              {idx + 1} de {totalCount} · #{movie.rank} en la lista
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => canPrev && setIdx(idx - 1)}
              disabled={!canPrev}
              className="p-2 bg-white border border-gray-200 rounded-full shadow-sm hover:bg-gray-50 disabled:opacity-30 transition-all"
            >
              <ChevronLeft size={20} className="text-gray-700" />
            </button>
            <button
              onClick={handleNext}
              disabled={!canNext || loadingMore}
              className="p-2 bg-white border border-gray-200 rounded-full shadow-sm hover:bg-gray-50 disabled:opacity-30 transition-all"
            >
              {loadingMore ? (
                <Loader2 size={20} className="text-gray-500 animate-spin" />
              ) : (
                <ChevronRight size={20} className="text-gray-700" />
              )}
            </button>
          </div>
        </div>

        <div className="flex justify-center mb-3">
          <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold shadow ${
            movie.rank === 1 ? 'bg-amber-400 text-amber-900' :
            movie.rank <= 10 ? 'bg-amber-500 text-white' :
            'bg-gray-800 text-white'
          }`}>
            #{movie.rank} en la lista
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            <MovieCard
              movie={movieAsMovie}
              onLike={() => onToggleLiked(movie.tmdb_id)}
              onSkip={handleNext}
              onDetails={() => {}}
              onMarkAsWatched={() => isWatched ? onUnwatch(movie.tmdb_id) : onWatchClick(movie)}
              isWatched={isWatched}
              userRating={watchInfo?.rating}
              partnerStatus={partnerStatus}
            />
          </div>

          <div className="lg:col-span-1 flex flex-col gap-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Acciones</h3>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => onToggleLiked(movie.tmdb_id)}
                  disabled={actionLoading === movie.tmdb_id}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isLiked
                      ? 'bg-rose-500 text-white shadow-md shadow-rose-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-rose-50 hover:text-rose-500'
                  }`}
                >
                  <Heart size={16} className={isLiked ? 'fill-white' : ''} />
                  {isLiked ? 'Me gusta (quitar)' : 'Me gusta'}
                </button>
                <button
                  onClick={() => isWatched ? onUnwatch(movie.tmdb_id) : onWatchClick(movie)}
                  disabled={actionLoading === movie.tmdb_id}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isWatched
                      ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-emerald-50 hover:text-emerald-600'
                  }`}
                >
                  {actionLoading === movie.tmdb_id ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Eye size={16} />
                  )}
                  {isWatched ? 'Vista (quitar)' : 'Marcar como vista'}
                </button>
                {isWatched && (
                  <button
                    onClick={() => onWatchClick(movie)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-gray-50 text-gray-600 hover:bg-gray-100 transition-all"
                  >
                    <Star size={16} className="text-amber-400" />
                    {watchInfo?.rating ? `Mi nota: ${watchInfo.rating}/10` : 'Añadir nota / puntuación'}
                  </button>
                )}
              </div>
            </div>

            {partnerProfile && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Tu pareja</h3>
                <div className="flex items-center gap-2">
                  <Avatar name={partnerProfile.name} avatarUrl={partnerProfile.avatar_url} size={32} />
                  <div className="flex-1 text-sm text-gray-600">{partnerProfile.name}</div>
                  <div className="flex gap-1.5">
                    {partnerLiked.has(movie.tmdb_id) && (
                      <span className="bg-rose-100 text-rose-600 text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                        <Heart size={10} className="fill-rose-500" /> Le gusta
                      </span>
                    )}
                    {partnerWatched.has(movie.tmdb_id) && (
                      <span className="bg-emerald-100 text-emerald-700 text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                        <Eye size={10} /> Vista
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Navegar</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => canPrev && setIdx(idx - 1)}
                  disabled={!canPrev}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-30 rounded-xl text-sm font-medium text-gray-700 transition-all"
                >
                  <ChevronLeft size={16} />
                  Anterior
                </button>
                <button
                  onClick={handleNext}
                  disabled={!canNext || loadingMore}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-30 rounded-xl text-sm font-medium text-gray-700 transition-all"
                >
                  {loadingMore ? <Loader2 size={16} className="animate-spin" /> : <ChevronRight size={16} />}
                  Siguiente
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GlobalListPage({ listId, onBack }: GlobalListPageProps) {
  const { profile, partnerProfile } = useAuth();
  const [list, setList] = useState<GlobalList | null>(null);
  const [movies, setMovies] = useState<MovieData[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  const [userWatched, setUserWatched] = useState<Map<number, WatchData>>(new Map());
  const [userLiked, setUserLiked] = useState<Set<number>>(new Set());
  const [partnerWatched, setPartnerWatched] = useState<Map<number, WatchData>>(new Map());
  const [partnerLiked, setPartnerLiked] = useState<Set<number>>(new Set());

  const [ratingModal, setRatingModal] = useState<MovieData | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [detailModal, setDetailModal] = useState<MovieData | null>(null);
  const [discoveryMode, setDiscoveryMode] = useState(false);

  useEffect(() => {
    loadList();
    loadUserInteractions();
  }, [listId]);

  const loadList = async () => {
    const { data } = await supabase
      .from('global_lists')
      .select('*')
      .eq('id', listId)
      .maybeSingle();
    setList(data);
  };

  const loadUserInteractions = async () => {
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

  const loadMovies = useCallback(async (currentOffset: number, append: boolean) => {
    if (currentOffset === 0) setLoading(true);
    else setLoadingMore(true);

    try {
      const { data: items, count } = await supabase
        .from('global_list_items')
        .select('id, movie_tmdb_id, rank', { count: 'exact' })
        .eq('list_id', listId)
        .order('rank', { ascending: true })
        .range(currentOffset, currentOffset + BATCH_SIZE - 1);

      if (count !== null && currentOffset === 0) setTotalCount(count);

      const enriched = await Promise.all(
        (items || []).map(async (item: GlobalListItem) => {
          try {
            const details = await tmdbService.getMovieDetails(item.movie_tmdb_id);
            return {
              tmdb_id: item.movie_tmdb_id,
              rank: item.rank,
              title: details.title,
              poster_url: details.poster_path ? tmdbService.getPosterUrl(details.poster_path, 'w342') : null,
              release_year: details.release_date ? new Date(details.release_date).getFullYear() : null,
              vote_average: details.vote_average ?? null,
            } as MovieData;
          } catch {
            return {
              tmdb_id: item.movie_tmdb_id,
              rank: item.rank,
              title: `Película #${item.movie_tmdb_id}`,
              poster_url: null,
              release_year: null,
              vote_average: null,
            } as MovieData;
          }
        })
      );

      if (append) {
        setMovies((prev) => [...prev, ...enriched]);
      } else {
        setMovies(enriched);
      }

      setHasMore((items || []).length === BATCH_SIZE);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [listId]);

  useEffect(() => {
    loadMovies(0, false);
  }, [loadMovies]);

  const loadMore = () => {
    const newOffset = offset + BATCH_SIZE;
    setOffset(newOffset);
    loadMovies(newOffset, true);
  };

  const handleWatchClick = (movie: MovieData) => {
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

  const watchedCount = movies.filter((m) => userWatched.has(m.tmdb_id)).length;

  if (discoveryMode) {
    return (
      <>
        <DiscoveryView
          movies={movies}
          totalCount={totalCount}
          onLoadMore={loadMore}
          hasMore={hasMore}
          loadingMore={loadingMore}
          onClose={() => setDiscoveryMode(false)}
          listName={list?.name ?? ''}
          userWatched={userWatched}
          userLiked={userLiked}
          partnerWatched={partnerWatched}
          partnerLiked={partnerLiked}
          onWatchClick={handleWatchClick}
          onUnwatch={handleUnwatch}
          onToggleLiked={toggleLiked}
          actionLoading={actionLoading}
          profile={profile}
          partnerProfile={partnerProfile}
        />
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
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50 pb-24">
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft size={20} className="text-gray-700" />
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Trophy size={20} className="text-amber-500 flex-shrink-0" />
              <h1 className="text-xl font-bold text-gray-900 truncate">{list?.name ?? 'Cargando...'}</h1>
            </div>
            {!loading && (
              <p className="text-xs text-gray-500 mt-0.5 pl-7">{watchedCount} de {totalCount} vistas</p>
            )}
          </div>
          {!loading && (
            <button
              onClick={() => setDiscoveryMode(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-full text-xs font-semibold transition-colors shadow-sm"
              title="Modo descubrimiento"
            >
              <Play size={13} />
              Explorar
            </button>
          )}
          {list?.source_url && (
            <a
              href={list.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
              title="Ver en IMDB"
            >
              <ExternalLink size={18} />
            </a>
          )}
        </div>

        {!loading && totalCount > 0 && (
          <div className="max-w-4xl mx-auto px-4 pb-3">
            <div className="w-full bg-gray-100 rounded-full h-1.5">
              <div
                className="bg-gradient-to-r from-amber-400 to-orange-500 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${(watchedCount / totalCount) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="max-w-4xl mx-auto px-4 pt-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 size={32} className="text-amber-500 animate-spin" />
            <p className="text-gray-500 text-sm">Cargando películas...</p>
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
                  className={`flex items-center gap-3 bg-white rounded-2xl shadow-sm border transition-all duration-200 p-3 ${borderClass} ${
                    isWatched ? 'bg-emerald-50/30' : ''
                  } ${bothLiked ? 'bg-rose-50/20' : ''}`}
                >
                  <div className="flex-shrink-0 w-7 text-center">
                    <span className={`text-sm font-bold ${movie.rank <= 10 ? 'text-amber-500' : 'text-gray-400'}`}>
                      {movie.rank}
                    </span>
                  </div>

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
                          {!watchInfo?.rating && (
                            <Check size={10} className="text-emerald-600" />
                          )}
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
                          {!partnerWatchInfo?.rating && (
                            <Check size={10} className="text-emerald-600" />
                          )}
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

            {hasMore && (
              <div className="flex justify-center pt-4">
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="px-6 py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm flex items-center gap-2"
                >
                  {loadingMore ? (
                    <><Loader2 size={16} className="animate-spin" /> Cargando...</>
                  ) : (
                    'Cargar más'
                  )}
                </button>
              </div>
            )}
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
          rank={detailModal.rank}
          onClose={() => setDetailModal(null)}
        />
      )}
    </div>
  );
}
