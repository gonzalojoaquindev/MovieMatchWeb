import { useState, useEffect } from 'react';
import { ArrowLeft, UtensilsCrossed, AlertCircle } from 'lucide-react';
import RestaurantCard from '../components/RestaurantCard';
import { getRestaurants, Restaurant } from '../services/foursquareService';

interface RestaurantsPageProps {
  onBack: () => void;
}

export default function RestaurantsPage({ onBack }: RestaurantsPageProps) {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getRestaurants();
        setRestaurants(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to fetch restaurants'
        );
        console.error('Error fetching restaurants:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white pb-20">
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
              <UtensilsCrossed className="text-amber-600" />
              Find Restaurants
            </h1>
            <p className="text-gray-600 mt-1">
              Discover great dining spots to enjoy together
            </p>
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="inline-block">
                <div className="w-16 h-16 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin" />
              </div>
              <p className="text-gray-600 mt-4 font-medium">
                Loading restaurants...
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 flex items-start gap-4">
            <AlertCircle size={24} className="text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-900 mb-1">Error Loading Restaurants</h3>
              <p className="text-red-700 text-sm">{error}</p>
              <p className="text-red-600 text-xs mt-2">
                Please check that your Foursquare API key is configured in your environment variables.
              </p>
            </div>
          </div>
        )}

        {!loading && !error && restaurants.length === 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <UtensilsCrossed size={64} className="text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              No restaurants found nearby
            </h3>
            <p className="text-gray-600">
              Try adjusting your location or search parameters.
            </p>
          </div>
        )}

        {!loading && restaurants.length > 0 && (
          <div>
            <div className="mb-6">
              <p className="text-gray-600">
                Found <span className="font-bold text-gray-800">{restaurants.length}</span> restaurants
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {restaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant.fsq_id}
                  restaurant={restaurant}
                  onLike={() => console.log(`Liked: ${restaurant.name}`)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
