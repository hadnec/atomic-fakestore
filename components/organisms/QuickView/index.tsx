import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../../hooks/useCustomHooks';
import { setQuickViewProduct } from '../../../store/uiSlice';
import { X, Star } from 'lucide-react';
import { Text } from '../../atoms/Text';
import { AtomImage } from '../../atoms/Image';
import { ProductActions } from '../../molecules/ProductActions';
import { useFocusTrap } from '../../../hooks/useFocusTrap';

export const QuickView: React.FC = () => {
  const dispatch = useAppDispatch();
  const product = useAppSelector(state => state.ui.quickViewProduct);
  const modalRef = useRef<HTMLDivElement>(null);

  useFocusTrap(modalRef, !!product);

  if (!product) return null;

  const handleClose = () => dispatch(setQuickViewProduct(null));

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={handleClose} />
      
      <div ref={modalRef} className="relative bg-white dark:bg-gray-900 w-full max-w-4xl rounded-[2rem] overflow-hidden shadow-2xl animate-scale-up flex flex-col md:flex-row max-h-[90vh]" role="dialog" aria-modal="true">
        <button 
          onClick={handleClose}
          className="absolute top-4 right-4 z-10 p-2 bg-gray-100 dark:bg-white/10 rounded-full hover:bg-gray-200 transition-colors text-slate-900 dark:text-white"
          aria-label="Close Quick View"
        >
          <X size={20} />
        </button>

        {/* Image Side */}
        <div className="w-full md:w-1/2 bg-white dark:bg-white/5 p-8 flex items-center justify-center relative">
           <div className="w-64 h-64 md:w-80 md:h-80">
              <AtomImage src={product.image} fit="contain" className="dark:mix-blend-normal" />
           </div>
        </div>

        {/* Details Side */}
        <div className="w-full md:w-1/2 p-8 overflow-y-auto bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl flex flex-col">
           <div className="mb-auto">
              <Text variant="caption" className="text-accent uppercase mb-2">{product.category}</Text>
              <Text variant="h2" className="text-2xl font-bold mb-4 leading-tight">{product.title}</Text>
              
              <div className="flex items-center gap-2 mb-6">
                <div className="flex items-center gap-1 text-yellow-500">
                   <Star size={16} fill="currentColor" />
                   <span className="font-bold text-slate-900 dark:text-white">{product.rating.rate}</span>
                </div>
                <span className="text-gray-400 text-sm">({product.rating.count} reviews)</span>
              </div>

              <Text variant="h3" className="text-3xl font-bold mb-6">${product.price}</Text>

              <Text variant="body" className="text-gray-600 dark:text-gray-300 text-sm mb-8 line-clamp-6">
                 {product.description}
              </Text>
           </div>

           <div className="flex flex-col gap-3 mt-4">
              <ProductActions product={product} className="w-full" />
              
              <Link to={`/product/${product.id}`} onClick={handleClose} className="w-full text-center py-3 text-sm font-medium text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white transition-colors">
                 View Full Details
              </Link>
           </div>
        </div>
      </div>
    </div>
  );
};