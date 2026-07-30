import { Star } from 'lucide-react';

interface StarRatingProps {
  stars: 1 | 2 | 3;
  maxStars?: 1 | 2 | 3;
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: 'w-3 h-3',
  md: 'w-5 h-5',
  lg: 'w-7 h-7',
};

export function StarRating({ stars, size = 'md' }: StarRatingProps) {
  const sizeClass = sizeMap[size];

  return (
    <div className="flex gap-0.5">
      {[1, 2, 3].map((star) => (
        <Star
          key={star}
          className={`${sizeClass} ${
            star <= stars ? 'fill-star text-star' : 'text-cloud'
          }`}
        />
      ))}
    </div>
  );
}
