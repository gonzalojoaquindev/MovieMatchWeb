import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number | undefined;
  onRate?: (rating: number) => void;
  readonly?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function StarRating({
  rating,
  onRate,
  readonly = false,
  size = 'md',
}: StarRatingProps) {
  const sizeMap = {
    sm: { star: 16, gap: 2 },
    md: { star: 24, gap: 4 },
    lg: { star: 28, gap: 6 },
  };

  const { star, gap } = sizeMap[size];

  return (
    <div style={{ display: 'flex', gap: `${gap}px` }}>
      {[1, 2, 3, 4, 5].map((value) => (
        <button
          key={value}
          onClick={() => !readonly && onRate?.(value)}
          disabled={readonly}
          className="transition-transform hover:scale-110 disabled:hover:scale-100 disabled:cursor-default"
          type="button"
        >
          <Star
            size={star}
            className={
              rating && value <= rating
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            }
          />
        </button>
      ))}
    </div>
  );
}
