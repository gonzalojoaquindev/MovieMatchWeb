import { MapPin, Utensils, Navigation2, Heart } from 'lucide-react';
import { Restaurant } from '../services/foursquareService';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onLike?: () => void;
}

export default function RestaurantCard({ restaurant, onLike }: RestaurantCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const navigate = useNavigate();

  const handleLike = () => {
    setIsLiked(!isLiked);
    onLike?.();
  };

  const handleViewDetails = () => {
    navigate(`/restaurants/${restaurant.fsq_id}`, { state: restaurant });
  };

  const category = restaurant.categories?.[0];
  const categoryIcon = category?.icon
    ? `${category.icon.prefix}88${category.icon.suffix}`
    : null;

  const distance = restaurant.distance
    ? `${(restaurant.distance / 1000).toFixed(1)} km away`
    : null;

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 group">
      <div className="relative h-48 bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center overflow-hidden">
        {categoryIcon ? (
          <img
            src={categoryIcon}
            alt={category?.name}
            className="h-24 w-24 object-contain"
          />
        ) : (
          <Utensils size={48} className="text-white/80" />
        )}
        <button
          onClick={handleLike}
          className="absolute top-4 right-4 p-3 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-all duration-200 shadow-md hover:shadow-lg"
        >
          <Heart
            size={24}
            className={`transition-all ${
              isLiked
                ? 'fill-rose-500 text-rose-500'
                : 'text-gray-600 hover:text-rose-500'
            }`}
          />
        </button>
      </div>

      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-rose-500 transition-colors">
          {restaurant.name}
        </h3>

        {category && (
          <div className="mb-4 inline-block">
            <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm font-medium">
              {category.name}
            </span>
          </div>
        )}

        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <MapPin size={18} className="text-gray-400 flex-shrink-0 mt-0.5" />
            <p className="text-gray-600 text-sm leading-relaxed line-clamp-2">
              {restaurant.location.formatted_address}
            </p>
          </div>

          {distance && (
            <div className="flex items-center gap-3">
              <Navigation2 size={18} className="text-gray-400 flex-shrink-0" />
              <p className="text-gray-600 text-sm font-medium">{distance}</p>
            </div>
          )}
        </div>

        <button
          onClick={handleViewDetails}
          className="w-full mt-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl font-semibold transition-all duration-200 shadow-md hover:shadow-lg"
        >
          View Details
        </button>
      </div>
    </div>
  );
}
