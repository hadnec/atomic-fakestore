import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../../hooks/useCustomHooks';
import { addToCart, updateQuantity, removeFromCart } from '../../../store/cartSlice';
import { showToast } from '../../../store/uiSlice';
import { Product } from '../../../types';
import { Check, Minus, Plus, Trash2 } from 'lucide-react';

interface ProductActionsProps {
  product: Product;
  className?: string;
}

export const ProductActions: React.FC<ProductActionsProps> = ({ product, className = '' }) => {
  const dispatch = useAppDispatch();
  const cartItem = useAppSelector(state => state.cart.items.find(i => i.id === product.id));
  
  // State for the initial add animation
  const [buttonState, setButtonState] = useState<'idle' | 'animating' | 'success'>('idle');
  const [inputValue, setInputValue] = useState('');

  // Sync input value with cart quantity
  useEffect(() => {
    if (cartItem) {
      setInputValue(cartItem.quantity.toString());
    }
  }, [cartItem]);

  const handleAddToCart = async () => {
    if (buttonState === 'idle') {
      setButtonState('animating');

      // Fast animation sequence
      await new Promise(resolve => setTimeout(resolve, 300)); // Wait for shimmer
      setButtonState('success');
      
      await new Promise(resolve => setTimeout(resolve, 400)); // Short pause on checkmark
      
      dispatch(addToCart(product));
      dispatch(showToast({ message: 'Added to bag' }));
      setButtonState('idle'); // Reset state, but UI will switch to Quantity view because cartItem exists
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Allow empty string for typing, or numbers only
    const val = e.target.value;
    if (val === '' || /^[0-9]+$/.test(val)) {
      setInputValue(val);
    }
  };

  const handleInputBlur = () => {
    if (!cartItem) return;

    let newQty = parseInt(inputValue, 10);
    
    if (isNaN(newQty) || newQty < 1) {
      // If invalid or 0, reset to 1 or remove? Let's reset to 1 for safety, 
      // or if user typed 0 explicitly, maybe remove? 
      // Let's assume empty -> reset to 1. 0 -> remove.
      if (inputValue === '0') {
         dispatch(removeFromCart(product.id));
         dispatch(showToast({ message: 'Removed from bag', type: 'info' }));
         return;
      }
      newQty = 1;
      setInputValue('1');
    }

    dispatch(updateQuantity({ id: product.id, quantity: newQty }));
  };

  const increment = () => {
    if (cartItem) {
      dispatch(updateQuantity({ id: product.id, quantity: cartItem.quantity + 1 }));
    }
  };

  const decrement = () => {
    if (cartItem) {
      if (cartItem.quantity > 1) {
        dispatch(updateQuantity({ id: product.id, quantity: cartItem.quantity - 1 }));
      } else {
        dispatch(removeFromCart(product.id));
        dispatch(showToast({ message: 'Removed from bag', type: 'info' }));
      }
    }
  };

  // View: Quantity Control
  if (cartItem) {
    return (
      <div className={`flex items-center h-16 rounded-full bg-white dark:bg-white/10 border border-gray-200 dark:border-white/10 shadow-lg overflow-hidden animate-scale-up ${className}`}>
        <button 
          onClick={decrement}
          className="h-full w-16 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-white/10 transition-colors text-slate-900 dark:text-white active:scale-90"
        >
          {cartItem.quantity === 1 ? <Trash2 size={20} className="text-red-500" /> : <Minus size={20} />}
        </button>

        <div className="flex-1 h-full border-x border-gray-100 dark:border-white/5">
           <input 
             type="number" 
             className="w-full h-full bg-transparent text-center text-xl font-bold text-slate-900 dark:text-white outline-none"
             value={inputValue}
             onChange={handleInputChange}
             onBlur={handleInputBlur}
             onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
           />
        </div>

        <button 
          onClick={increment}
          className="h-full w-16 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-white/10 transition-colors text-slate-900 dark:text-white active:scale-90"
        >
          <Plus size={20} />
        </button>
      </div>
    );
  }

  // View: Add To Cart Button
  return (
    <button 
      onClick={handleAddToCart}
      disabled={buttonState !== 'idle'}
      className={`
        relative overflow-hidden h-16 text-lg font-bold rounded-full shadow-xl transition-all duration-200 ease-out
        ${buttonState === 'idle' 
          ? 'bg-black text-white hover:bg-slate-800 dark:bg-white dark:text-black dark:hover:bg-gray-200 shadow-blue-900/10' 
          : 'bg-green-500 text-white scale-95'}
        ${className}
      `}
    >
      {/* Shimmer Effect Element */}
      {buttonState === 'animating' && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-[-20deg] w-1/2 h-full animate-shimmer blur-sm" />
      )}

      <div className="relative w-full h-full flex items-center justify-center">
          {/* Text Content */}
          <span className={`absolute transition-all duration-150 transform ${buttonState === 'success' ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
            Add to Bag
          </span>
          
          {/* Success Icon */}
          <span className={`absolute transition-all duration-150 transform ${buttonState === 'success' ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
            <Check size={28} strokeWidth={3} />
          </span>
      </div>
    </button>
  );
};