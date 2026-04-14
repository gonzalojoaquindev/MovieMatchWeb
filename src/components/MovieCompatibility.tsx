import { Heart } from 'lucide-react';

interface GenreCompatibility {
  genre: string;
  percentage: number;
}

interface MovieCompatibilityProps {
  overallCompatibility: number;
  genreCompatibility: GenreCompatibility[];
}

export default function MovieCompatibility({
  overallCompatibility,
  genreCompatibility,
}: MovieCompatibilityProps) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-gradient-to-br from-pink-500 to-rose-500 rounded-lg">
          <Heart size={18} className="text-white fill-white" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-800">Movie Compatibility</h3>
          <p className="text-gray-500 text-xs">Based on your ratings and likes</p>
        </div>
      </div>

      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-600 text-sm font-medium">Overall Match</span>
          <span className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-rose-500 bg-clip-text text-transparent">
            {overallCompatibility}%
          </span>
        </div>
        <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-pink-500 to-rose-500 rounded-full transition-all duration-500"
            style={{ width: `${overallCompatibility}%` }}
          />
        </div>
      </div>

      {genreCompatibility && genreCompatibility.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-gray-700 mb-3">
            Compatibility by Genre
          </h4>
          <div className="space-y-3">
            {genreCompatibility.map((item) => (
              <div key={item.genre}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-600">{item.genre}</span>
                  <span className="text-xs font-semibold text-gray-800">
                    {item.percentage}%
                  </span>
                </div>
                <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-pink-400 to-rose-400 rounded-full transition-all duration-500"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
