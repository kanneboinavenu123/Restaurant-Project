import { Utensils } from 'lucide-react';
import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Urban Spoon Kitchen',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#EFEDE6] text-[#5C5A54] border border-[#E4E1D8] p-6 text-center ${className}`}
      >
        <Utensils className="w-7 h-7 mb-2 text-[#1B4332]" aria-hidden="true" />
        <span className="font-display text-base font-semibold text-[#181816]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
