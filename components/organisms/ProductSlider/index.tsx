import React, { useRef } from 'react';
import { Product } from '../../../types';
import { ProductCard } from '../../molecules/ProductCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface SliderProps {
  products: Product[];
}

export const ProductSlider: React.FC<SliderProps> = ({ products }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { clientWidth } = scrollRef.current;
      const scrollAmount = clientWidth * 0.6;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="relative group/slider">
      <button 
        onClick={() => scroll('left')}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white p-3 rounded-full shadow-lg opacity-0 group-hover/slider:opacity-100 transition-opacity"
      >
        <ChevronLeft />
      </button>
      
      <div 
        ref={scrollRef}
        className="flex overflow-x-auto gap-4 pb-8 px-4 scrollbar-hide snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {products.map((product) => (
          <div 
            key={product.id} 
            className="flex-none w-[60vw] md:w-[40vw] lg:w-[25vw] h-[500px] snap-center"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>

      <button 
        onClick={() => scroll('right')}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white p-3 rounded-full shadow-lg opacity-0 group-hover/slider:opacity-100 transition-opacity"
      >
        <ChevronRight />
      </button>
    </div>
  );
};