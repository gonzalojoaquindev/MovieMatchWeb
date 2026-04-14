import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Navigation2, Tag } from 'lucide-react';
import { Restaurant } from '../services/foursquareService';

export default function RestaurantDetailPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const restaurant = location.state as Restaurant | undefined;

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white pb-20">
        <div className="max-w-screen-xl mx-auto px-4 py-6">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors mb-6"
          >
            <ArrowLeft size={24} />
          </button>

          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Restaurant details not available.
            </h2>
            <p className="text-gray-600 mb-6">
              Please select a restaurant from the list to view details.
            </p>
            <button
              onClick={() => navigate(-1)}
              className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-semibold hover:from-amber-600 hover:to-orange-600 transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const category = restaurant.categories?.[0];
  const categoryIcon = category?.icon
    ? `${category.icon.prefix}64${category.icon.suffix}`
    : null;

  const distanceInMeters = restaurant.distance
    ? `${restaurant.distance.toLocaleString()} m`
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white pb-20">
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors mb-6 inline-flex items-center gap-2 text-gray-700 hover:text-gray-900"
        >
          <ArrowLeft size={24} />
          <span className="text-sm font-medium">Back</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-br from-amber-400 to-orange-500 p-12 flex items-center justify-center min-h-80">
                {categoryIcon ? (
                  <img
                    src={categoryIcon}
                    alt={category?.name}
                    className="h-40 w-40 object-contain drop-shadow-lg"
                  />
                ) : (
                  <div className="text-white/40 text-center">
                    <Tag size={80} />
                    <p className="mt-4 text-white/60">No icon available</p>
                  </div>
                )}
              </div>

              <div className="p-8">
                <h1 className="text-4xl font-bold text-gray-800 mb-6">
                  {restaurant.name}
                </h1>

                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <MapPin size={24} className="text-amber-600" />
                      Location
                    </h2>
                    <div className="bg-amber-50 rounded-2xl p-6 border border-amber-200">
                      <p className="text-gray-700 text-lg leading-relaxed">
                        {restaurant.location.formatted_address}
                      </p>
                      {restaurant.location.latitude &&
                        restaurant.location.longitude && (
                          <p className="text-gray-500 text-sm mt-3">
                            {restaurant.location.latitude.toFixed(4)},{' '}
                            {restaurant.location.longitude.toFixed(4)}
                          </p>
                        )}
                    </div>
                  </div>

                  {distanceInMeters && (
                    <div>
                      <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <Navigation2 size={24} className="text-amber-600" />
                        Distance
                      </h2>
                      <div className="bg-amber-50 rounded-2xl p-6 border border-amber-200">
                        <p className="text-gray-700 text-2xl font-bold">
                          {distanceInMeters}
                        </p>
                        <p className="text-gray-500 text-sm mt-2">
                          from your current location
                        </p>
                      </div>
                    </div>
                  )}

                  {restaurant.categories && restaurant.categories.length > 0 && (
                    <div>
                      <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <Tag size={24} className="text-amber-600" />
                        Categories
                      </h2>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {restaurant.categories.map((cat, index) => (
                          <div
                            key={index}
                            className="bg-white border-2 border-amber-200 rounded-2xl p-4 hover:border-amber-400 hover:shadow-md transition-all duration-200"
                          >
                            {cat.icon && (
                              <img
                                src={`${cat.icon.prefix}32${cat.icon.suffix}`}
                                alt={cat.name}
                                className="h-8 w-8 object-contain mb-2"
                              />
                            )}
                            <p className="text-sm font-medium text-gray-700">
                              {cat.name}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-lg p-8 sticky top-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6">
                Restaurant Info
              </h3>

              <div className="space-y-4">
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-4 border border-amber-200">
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">
                    Name
                  </p>
                  <p className="text-gray-800 font-semibold truncate">
                    {restaurant.name}
                  </p>
                </div>

                {category && (
                  <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-4 border border-amber-200">
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">
                      Primary Category
                    </p>
                    <p className="text-gray-800 font-semibold">
                      {category.name}
                    </p>
                  </div>
                )}

                {distanceInMeters && (
                  <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-4 border border-amber-200">
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">
                      Distance
                    </p>
                    <p className="text-gray-800 font-semibold">
                      {distanceInMeters}
                    </p>
                  </div>
                )}

                <button className="w-full mt-6 py-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl font-semibold transition-all duration-200 shadow-md hover:shadow-lg">
                  Add to Plans
                </button>

                <button className="w-full py-4 border-2 border-amber-300 text-amber-600 rounded-xl font-semibold hover:bg-amber-50 transition-colors duration-200">
                  Share
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
