import { useState, useEffect } from 'react';
import { Heart, Film, Star, TrendingUp } from 'lucide-react';
import MovieCompatibility from '../components/MovieCompatibility';
import { compatibilityService, CompatibilityData } from '../services/compatibilityService';
import { movieInteractionService } from '../services/movieInteractionService';

export default function HomePage() {
  const [compatibilityData, setCompatibilityData] = useState<CompatibilityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalLikes: 0,
    totalWatches: 0,
    sharedMovies: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [compatibility, likes, watches] = await Promise.all([
        compatibilityService.calculateCompatibility(),
        movieInteractionService.getLikedMovies(),
        movieInteractionService.getWatchedMovies(),
      ]);

      setCompatibilityData(compatibility);
      setStats({
        totalLikes: likes.length,
        totalWatches: watches.length,
        sharedMovies: compatibility.totalSharedLikes + compatibility.totalSharedWatches,
      });
    } catch (error) {
      console.error('Error loading compatibility data:', error);
      setCompatibilityData({
        overallCompatibility: 0,
        genreCompatibility: [],
        totalSharedLikes: 0,
        totalSharedWatches: 0,
        averageRatingDifference: 0,
      });
      setStats({
        totalLikes: 0,
        totalWatches: 0,
        sharedMovies: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 to-white pb-20">
      <div className="max-w-screen-xl mx-auto px-4 py-5">
        <div className="text-center mb-5">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-pink-500 to-rose-500 rounded-full mb-3">
            <Heart size={28} className="text-white fill-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-1">LoveChallenges</h1>
          <p className="text-gray-600 text-sm">Create memories together, one challenge at a time</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 max-w-6xl mx-auto mb-5">
          <div className="bg-white rounded-xl shadow-lg p-4 border border-rose-100">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 bg-pink-100 rounded-lg">
                <Heart size={18} className="text-pink-600" />
              </div>
              <h3 className="text-sm font-bold text-gray-800">Movies Liked</h3>
            </div>
            <p className="text-3xl font-bold text-pink-600">{stats.totalLikes}</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-4 border border-blue-100">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 bg-blue-100 rounded-lg">
                <Film size={18} className="text-blue-600" />
              </div>
              <h3 className="text-sm font-bold text-gray-800">Movies Watched</h3>
            </div>
            <p className="text-3xl font-bold text-blue-600">{stats.totalWatches}</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-4 border border-green-100">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 bg-green-100 rounded-lg">
                <Star size={18} className="text-green-600" />
              </div>
              <h3 className="text-sm font-bold text-gray-800">Shared Movies</h3>
            </div>
            <p className="text-3xl font-bold text-green-600">{stats.sharedMovies}</p>
          </div>
        </div>

        <div className="max-w-2xl mx-auto">
          {loading ? (
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <div className="flex flex-col items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-pink-500 mb-3"></div>
                <p className="text-gray-600 text-sm">Calculating compatibility...</p>
              </div>
            </div>
          ) : compatibilityData ? (
            <MovieCompatibility
              overallCompatibility={compatibilityData.overallCompatibility}
              genreCompatibility={compatibilityData.genreCompatibility}
            />
          ) : (
            <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-gray-100 rounded-full mb-3">
                <TrendingUp size={28} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">No Data Yet</h3>
              <p className="text-gray-600 text-sm">
                Start liking and watching movies to see your compatibility!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
