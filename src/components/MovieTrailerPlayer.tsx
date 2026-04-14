import { useState, useEffect, useRef } from 'react';
import { Play, Loader2 } from 'lucide-react';
import { tmdbService } from '../services/tmdbService';

interface MovieTrailerPlayerProps {
  tmdbId: number;
  posterUrl: string;
  title: string;
  height?: string;
}

type LoadState = 'idle' | 'loading' | 'ready' | 'error';

export default function MovieTrailerPlayer({
  tmdbId,
  posterUrl,
  title,
  height = 'h-[580px]',
}: MovieTrailerPlayerProps) {
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [loadState, setLoadState] = useState<LoadState>('idle');
  const [iframeReady, setIframeReady] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setTrailerKey(null);
    setLoadState('idle');
    setIframeReady(false);
    setShowTrailer(false);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const fetchTrailer = async () => {
      setLoadState('loading');
      try {
        const data = await tmdbService.getMovieVideos(tmdbId);
        if (controller.signal.aborted) return;

        const key = tmdbService.getTrailerKey(data.results);
        if (key) {
          setTrailerKey(key);
          setLoadState('ready');
        } else {
          setLoadState('error');
        }
      } catch {
        if (!controller.signal.aborted) {
          setLoadState('error');
        }
      }
    };

    fetchTrailer();

    return () => {
      controller.abort();
    };
  }, [tmdbId]);

  const handlePlayClick = () => {
    setShowTrailer(true);
  };

  const showPoster = !showTrailer || !iframeReady;

  return (
    <div className={`relative w-full ${height} overflow-hidden`}>
      <img
        src={posterUrl}
        alt={title}
        className={`w-full h-full object-cover transition-opacity duration-500 ${
          showPoster ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ position: 'absolute', inset: 0 }}
      />

      {showTrailer && trailerKey && (
        <iframe
          ref={iframeRef}
          className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${
            iframeReady ? 'opacity-100' : 'opacity-0'
          }`}
          src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=0&rel=0&modestbranding=1&playsinline=1`}
          title={`${title} trailer`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          onLoad={() => setIframeReady(true)}
        />
      )}

      {!showTrailer && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          {loadState === 'loading' && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2">
              <div className="bg-black/50 backdrop-blur-sm rounded-2xl px-4 py-3 flex items-center gap-2.5">
                <Loader2 size={18} className="text-white animate-spin" />
                <span className="text-white text-sm font-medium">Loading trailer...</span>
              </div>
            </div>
          )}

          {loadState === 'ready' && (
            <button
              onClick={handlePlayClick}
              className="pointer-events-auto absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center gap-2 focus:outline-none"
            >
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md border-2 border-white/60 flex items-center justify-center group-hover:bg-white/35 group-hover:scale-110 transition-all duration-200 shadow-2xl">
                <Play size={28} className="text-white fill-white ml-1" />
              </div>
              <span className="text-white text-xs font-semibold bg-black/40 backdrop-blur-sm px-3 py-1 rounded-full">
                Watch Trailer
              </span>
            </button>
          )}
        </div>
      )}

      {showTrailer && !iframeReady && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-black/50 backdrop-blur-sm rounded-2xl px-4 py-3 flex items-center gap-2.5">
            <Loader2 size={18} className="text-white animate-spin" />
            <span className="text-white text-sm font-medium">Loading trailer...</span>
          </div>
        </div>
      )}
    </div>
  );
}
