import React from 'react';
import { Star } from 'lucide-react';
import { motion } from 'framer-motion';

interface RatingSelectorProps {
  value: number;
  onChange: (val: number) => void;
}

export const RatingSelector: React.FC<RatingSelectorProps> = ({
  value,
  onChange,
}) => {
  return (
    <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Experience rating in stars">
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= value;
        return (
          <motion.button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            whileHover={{ scale: 1.25 }}
            whileTap={{ scale: 0.9 }}
            className="focus:outline-none p-1 shrink-0 cursor-pointer"
            role="radio"
            aria-checked={isFilled}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
          >
            <Star
              size={24}
              className={
                isFilled
                  ? 'fill-amber-400 text-amber-400 drop-shadow-sm'
                  : 'text-slate-300 dark:text-slate-700'
              }
            />
          </motion.button>
        );
      })}
    </div>
  );
};

export default RatingSelector;
