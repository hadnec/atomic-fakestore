import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fit?: 'cover' | 'contain' | 'fill';
}

export const AtomImage: React.FC<ImageProps> = ({ fit = 'cover', className = '', src, alt, ...props }) => {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  const fits = {
    cover: 'object-cover',
    contain: 'object-contain',
    fill: 'object-fill',
  };

  return (
    <div className={`relative w-full h-full overflow-hidden bg-gray-100 dark:bg-white/5 ${className}`}>
      {/* Placeholder / Blur base */}
      {status === 'loading' && (
        <div className="absolute inset-0 bg-gray-200 dark:bg-white/10 animate-pulse" />
      )}

      {/* Error State */}
      {status === 'error' && (
        <div className="absolute inset-0 flex items-center justify-center text-gray-400">
          <ImageOff size={24} />
        </div>
      )}
      
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}
        className={`w-full h-full ${fits[fit]} transition-all duration-700 ease-out ${status === 'loaded' ? 'opacity-100 blur-0 scale-100' : 'opacity-0 blur-xl scale-105'}`}
        {...props}
      />
    </div>
  );
};