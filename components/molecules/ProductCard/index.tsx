import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../../../types';
import { AtomImage } from '../../atoms/Image';
import { Text } from '../../atoms/Text';
import { Eye } from 'lucide-react';
import { useAppDispatch } from '../../../hooks/useCustomHooks';
import { setQuickViewProduct } from '../../../store/uiSlice';

interface ProductCardProps {
  product: Product;
  simple?: boolean;
  onClick?: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, simple = false, onClick }) => {
  const dispatch = useAppDispatch();
  
  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(setQuickViewProduct(product));
  };

  const CardContent = (
    <div className="flex flex-col h-full rounded-3xl overflow-hidden bg-white dark:bg-gray-900/60 shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 border border-white/50 dark:border-white/10 backdrop-blur-xl">
      <div className="h-56 p-8 flex items-center justify-center bg-white dark:bg-black relative overflow-hidden">
        <div className="w-full h-full transition-transform duration-700 group-hover/card:scale-110 mix-blend-multiply dark:mix-blend-normal">
            <AtomImage src={product.image} alt={product.title} fit="contain" />
        </div>
        
        {/* Quick View Button */}
        <button 
          onClick={handleQuickView}
          className="absolute bottom-4 right-4 p-3 bg-black/10 dark:bg-white/20 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black backdrop-blur-md rounded-full opacity-0 group-hover/card:opacity-100 translate-y-4 group-hover/card:translate-y-0 transition-all duration-300 z-10"
          title="Quick View"
        >
          <Eye size={18} />
        </button>
      </div>
      <div className="p-6 flex flex-col flex-grow bg-white/60 dark:bg-white/5 backdrop-blur-md border-t border-white/20 dark:border-white/5">
        <Text variant="h3" className="line-clamp-1 mb-2 group-hover/card:text-accent transition-colors text-base font-semibold">
          {product.title}
        </Text>
        {!simple && (
            <>
              <Text variant="caption" className="capitalize mb-3 opacity-60 dark:text-gray-400">{product.category}</Text>
              <Text variant="body" className="text-[11px] uppercase tracking-wider font-medium text-gray-500 dark:text-gray-400 line-clamp-3 mb-4 leading-relaxed">
                {product.description}
              </Text>
            </>
        )}
        <div className="mt-auto flex justify-between items-center">
            <Text variant="h3" className="font-bold text-lg">${product.price}</Text>
            <div className="flex items-center gap-1 text-xs font-bold bg-black/5 dark:bg-white/10 text-slate-900 dark:text-white px-3 py-1 rounded-full backdrop-blur-sm">
              <span className="text-yellow-500">★</span> {product.rating?.rate}
            </div>
        </div>
      </div>
    </div>
  );

  if (onClick) {
    return (
      <div onClick={onClick} className="cursor-pointer group/card h-full block relative">
        {CardContent}
      </div>
    );
  }

  return (
    <Link to={`/product/${product.id}`} className="group/card h-full block relative">
      {CardContent}
    </Link>
  );
};
