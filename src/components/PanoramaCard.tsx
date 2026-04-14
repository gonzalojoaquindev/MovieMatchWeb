import { Video as LucideIcon } from 'lucide-react';

interface PanoramaCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  gradient: string;
  onExplore: () => void;
}

export default function PanoramaCard({
  icon: Icon,
  title,
  description,
  gradient,
  onExplore,
}: PanoramaCardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer ${gradient}`}
      onClick={onExplore}
    >
      <div className="flex flex-col h-full">
        <div className="mb-4">
          <Icon size={40} className="text-white" />
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
        <p className="text-white/90 text-sm mb-6 flex-grow">{description}</p>
        <button className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white font-semibold py-2 px-6 rounded-full transition-all duration-200 self-start">
          Explore
        </button>
      </div>
    </div>
  );
}
