import React from 'react'
import { FiStar } from 'react-icons/fi'

export default function StarRating({ rating = 0, max = 5, size = 16, interactive = false, onChange }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <button
          key={i}
          type={interactive ? 'button' : undefined}
          onClick={interactive && onChange ? () => onChange(i + 1) : undefined}
          className={interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}
        >
          <FiStar
            size={size}
            className={i < Math.round(rating) ? 'text-gold' : 'text-border'}
            fill={i < Math.round(rating) ? '#C9A24D' : 'none'}
          />
        </button>
      ))}
    </div>
  )
}



