import { Film, UtensilsCrossed, Trees, Plane, Dices } from 'lucide-react';
import PanoramaCard from '../components/PanoramaCard';

interface PanoramasPageProps {
  onNavigateToMovies: () => void;
  onNavigateToRestaurants: () => void;
}

export default function PanoramasPage({ onNavigateToMovies, onNavigateToRestaurants }: PanoramasPageProps) {
  const activities = [
    {
      id: 'movies',
      icon: Film,
      title: 'Movies',
      description: 'Discover your next movie night together with personalized recommendations',
      gradient: 'bg-gradient-to-br from-pink-500 to-rose-600',
      onExplore: onNavigateToMovies,
    },
    {
      id: 'restaurants',
      icon: UtensilsCrossed,
      title: 'Restaurants',
      description: 'Find the perfect dining spot for your next date',
      gradient: 'bg-gradient-to-br from-amber-500 to-orange-600',
      onExplore: onNavigateToRestaurants,
    },
    {
      id: 'outdoor',
      icon: Trees,
      title: 'Outdoor Activities',
      description: 'Explore nature and outdoor adventures together',
      gradient: 'bg-gradient-to-br from-emerald-500 to-green-600',
      onExplore: () => alert('Coming soon!'),
    },
    {
      id: 'travel',
      icon: Plane,
      title: 'Travel Ideas',
      description: 'Plan your dream getaway and create lasting memories',
      gradient: 'bg-gradient-to-br from-blue-500 to-cyan-600',
      onExplore: () => alert('Coming soon!'),
    },
    {
      id: 'fun',
      icon: Dices,
      title: 'Fun Plans',
      description: 'Spontaneous ideas for quality time together',
      gradient: 'bg-gradient-to-br from-violet-500 to-fuchsia-600',
      onExplore: () => alert('Coming soon!'),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pb-20">
      <div className="max-w-screen-xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Panoramas</h1>
          <p className="text-gray-600">
            Discover activities and experiences to enjoy together
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activities.map((activity) => (
            <PanoramaCard
              key={activity.id}
              icon={activity.icon}
              title={activity.title}
              description={activity.description}
              gradient={activity.gradient}
              onExplore={activity.onExplore}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
