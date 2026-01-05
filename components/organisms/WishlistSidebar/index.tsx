import React from 'react';
import { useAppSelector, useAppDispatch } from '../../../hooks/useCustomHooks';
import { toggleWishlist, toggleWishlistSidebar } from '../../../store/wishlistSlice';
import { addToCart } from '../../../store/cartSlice';
import { showToast } from '../../../store/uiSlice';
import { X, ShoppingBag, Trash2, Heart } from 'lucide-react';
import { Text } from '../../atoms/Text';
import { AtomImage } from '../../atoms/Image';

export const WishlistSidebar: React.FC = () => {
  const dispatch = useAppDispatch();
  const { items, isOpen } = useAppSelector(state => state.wishlist);

  const moveToCart = (product: any) => {
    dispatch(addToCart(product));
    dispatch(toggleWishlist(product)); // Remove from wishlist
    dispatch(showToast({ message: "Moved to bag", type: "success" }));
  };

  const removeItem = (product: any) => {
    dispatch(toggleWishlist(product));
    dispatch(showToast({ message: "Removed from wishlist", type: "info" }));
  };

  return (
    <div className={`fixed inset-0 z-[100] flex justify-end transition-all duration-500 ${isOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none delay-500'}`}>
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity duration-500 ${isOpen ? 'opacity-100' : 'opacity-0'}`}
        onClick={() => dispatch(toggleWishlistSidebar(false))}
      />
      
      {/* Floating Sidebar */}
      <div className={`relative w-full max-w-md h-[calc(100vh-2rem)] m-4 bg-white/90 dark:bg-gray-900/95 backdrop-blur-3xl shadow-2xl flex flex-col rounded-[2.5rem] border border-white/50 dark:border-white/10 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] overflow-hidden ${isOpen ? 'translate-x-0' : 'translate-x-[120%]'}`}>
        <div className="p-6 pt-8 flex items-center justify-between border-b border-gray-200/50 dark:border-white/10">
          <div className="flex items-center gap-3 px-2">
            <Heart className="text-slate-900 dark:text-white" />
            <Text variant="h2" className="text-xl">Wishlist ({items.length})</Text>
          </div>
          <button 
            onClick={() => dispatch(toggleWishlistSidebar(false))}
            className="p-3 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors text-slate-900 dark:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 space-y-4">
              <Heart size={48} strokeWidth={1} className="opacity-50" />
              <Text>Your wishlist is empty.</Text>
            </div>
          ) : (
            items.map(item => (
              <div key={item.id} className="flex gap-4 bg-white/50 dark:bg-white/5 p-4 rounded-3xl border border-white/50 dark:border-white/5 transition-colors group hover:border-gray-300 dark:hover:border-white/20">
                <div className="w-24 h-24 bg-white dark:bg-black rounded-2xl p-2 flex-shrink-0">
                  <AtomImage src={item.image} fit="contain" />
                </div>
                <div className="flex-1 flex flex-col justify-between py-1">
                  <Text variant="body" className="font-medium line-clamp-2 text-sm leading-tight mb-2 pr-4">{item.title}</Text>
                  <div className="flex justify-between items-end">
                     <Text variant="h3" className="text-base font-bold">${item.price}</Text>
                     <div className="flex gap-2">
                        <button 
                            onClick={() => removeItem(item)} 
                            className="w-9 h-9 flex items-center justify-center bg-gray-100 dark:bg-white/10 rounded-full hover:bg-red-50 hover:text-red-500 transition-colors"
                            title="Remove"
                        >
                            <Trash2 size={16} />
                        </button>
                        <button 
                            onClick={() => moveToCart(item)} 
                            className="w-9 h-9 flex items-center justify-center bg-black text-white dark:bg-white dark:text-black rounded-full hover:opacity-80 transition-opacity shadow-lg"
                            title="Add to Bag"
                        >
                            <ShoppingBag size={16} />
                        </button>
                     </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};