import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../../hooks/useCustomHooks';
import { toggleCart, removeFromCart, updateQuantity } from '../../../store/cartSlice';
import { X, Plus, Minus, Trash2, ShoppingBag, Trophy } from 'lucide-react';
import { Text } from '../../atoms/Text';
import { Button } from '../../atoms/Button';
import { AtomImage } from '../../atoms/Image';
import { LOYALTY_TIERS } from '../../../types';

export const CartSidebar: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { items, isOpen } = useAppSelector(state => state.cart);
  const { profile } = useAppSelector(state => state.user);

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  
  // Calculate Discount
  let discountRate = 0;
  let currentTier = LOYALTY_TIERS[0];
  
  if (profile) {
    const tier = LOYALTY_TIERS.find(t => t.level === profile.level);
    if (tier) {
      currentTier = tier;
      discountRate = tier.discount;
    }
  }

  const discountAmount = subtotal * discountRate;
  const total = subtotal - discountAmount;

  const handleCheckout = () => {
    dispatch(toggleCart(false));
    navigate('/checkout');
  };

  return (
    <div className={`fixed inset-0 z-[100] flex justify-end transition-all duration-500 ${isOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none delay-500'}`}>
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity duration-500 ${isOpen ? 'opacity-100' : 'opacity-0'}`}
        onClick={() => dispatch(toggleCart(false))}
      />
      
      {/* Floating Sidebar */}
      <div className={`relative w-full max-w-md h-[calc(100vh-2rem)] m-4 bg-white/90 dark:bg-gray-900/95 backdrop-blur-3xl shadow-2xl flex flex-col rounded-[2.5rem] border border-white/50 dark:border-white/10 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] overflow-hidden ${isOpen ? 'translate-x-0' : 'translate-x-[120%]'}`}>
        <div className="p-6 pt-8 flex items-center justify-between border-b border-gray-200/50 dark:border-white/10">
          <div className="flex items-center gap-3 px-2">
            <ShoppingBag className="text-slate-900 dark:text-white" />
            <Text variant="h2" className="text-xl">Your Bag ({items.length})</Text>
          </div>
          <button 
            onClick={() => dispatch(toggleCart(false))}
            className="p-3 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors text-slate-900 dark:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 space-y-4">
              <ShoppingBag size={48} strokeWidth={1} className="opacity-50" />
              <Text>Your bag is empty.</Text>
              <Button onClick={() => dispatch(toggleCart(false))} className="dark:bg-white dark:text-black dark:hover:bg-gray-200">Continue Shopping</Button>
            </div>
          ) : (
            items.map(item => (
              <div key={item.id} className="flex gap-4 bg-white/50 dark:bg-white/5 p-4 rounded-3xl border border-white/50 dark:border-white/5 transition-colors group hover:border-gray-300 dark:hover:border-white/20">
                <div className="w-24 h-24 bg-white rounded-2xl p-2 flex-shrink-0">
                  <AtomImage src={item.image} fit="contain" />
                </div>
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div className="flex justify-between items-start gap-2">
                    <Text variant="body" className="font-medium line-clamp-2 text-sm leading-tight pr-4">{item.title}</Text>
                    <button 
                      onClick={() => dispatch(removeFromCart(item.id))}
                      className="text-gray-400 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="flex justify-between items-end mt-2">
                    <div className="flex items-center gap-3 bg-gray-100 dark:bg-white/10 rounded-full px-1 py-1 border border-transparent group-hover:border-gray-200 dark:group-hover:border-white/10 transition-colors">
                      <button 
                        onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))}
                        className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white dark:hover:bg-white/20 shadow-sm hover:text-slate-900 dark:text-gray-300 dark:hover:text-white transition-all"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-sm font-bold w-4 text-center text-slate-900 dark:text-white">{item.quantity}</span>
                      <button 
                        onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))}
                         className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white dark:hover:bg-white/20 shadow-sm hover:text-slate-900 dark:text-gray-300 dark:hover:text-white transition-all"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <Text variant="h3" className="text-base font-bold">${(item.price * item.quantity).toFixed(2)}</Text>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-8 border-t border-gray-200/50 dark:border-white/10 bg-white/50 dark:bg-black/50 backdrop-blur-md">
            <div className="space-y-2 mb-6">
                <div className="flex justify-between items-center">
                  <Text className="text-gray-500 dark:text-gray-400 font-medium">Subtotal</Text>
                  <Text variant="h3" className="text-lg font-medium">${subtotal.toFixed(2)}</Text>
                </div>
                
                {profile && discountAmount > 0 && (
                   <div className="flex justify-between items-center text-accent dark:text-blue-400 animate-fade-in">
                      <div className="flex items-center gap-1">
                          <Trophy size={14} />
                          <span className="text-sm font-semibold">{currentTier.label} Discount ({(discountRate * 100).toFixed(0)}%)</span>
                      </div>
                      <span className="text-sm font-bold">-${discountAmount.toFixed(2)}</span>
                   </div>
                )}
                
                <div className="flex justify-between items-center pt-2 border-t border-gray-100 dark:border-white/5">
                  <Text variant="h2" className="text-3xl font-bold">${total.toFixed(2)}</Text>
                </div>
            </div>
            <Button className="w-full py-5 text-lg rounded-2xl dark:bg-white dark:text-black dark:hover:bg-gray-200 shadow-xl hover:shadow-2xl hover:-translate-y-0.5" onClick={handleCheckout}>Checkout</Button>
          </div>
        )}
      </div>
    </div>
  );
};
