import React, { useEffect, useState } from 'react';
import { useAppSelector, useAppDispatch } from '../../../hooks/useCustomHooks';
import { hideToast, ToastItem } from '../../../store/uiSlice';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

const SingleToast: React.FC<{ item: ToastItem }> = ({ item }) => {
  const dispatch = useAppDispatch();
  const [status, setStatus] = useState<'enter' | 'active' | 'exit'>('enter');
  const duration = item.duration || 3000;

  useEffect(() => {
    // Trigger entry animation
    const entryTimer = setTimeout(() => setStatus('active'), 10);

    const closeTimer = setTimeout(() => {
      handleClose();
    }, duration);
    return () => {
        clearTimeout(entryTimer);
        clearTimeout(closeTimer);
    };
  }, []);

  const handleClose = () => {
    setStatus('exit');
    setTimeout(() => {
        dispatch(hideToast(item.id));
    }, 500); // Matched with CSS duration
  };

  const getAnimationClasses = () => {
      switch (status) {
          case 'enter': return 'opacity-0 translate-y-8 scale-95';
          case 'active': return 'opacity-100 translate-y-0 scale-100';
          case 'exit': return 'opacity-0 translate-x-12 scale-95';
          default: return '';
      }
  };

  return (
    <div className={`
      relative overflow-hidden w-80 rounded-2xl shadow-2xl backdrop-blur-xl border border-white/20 transform transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]
      ${getAnimationClasses()}
      ${item.type === 'success' ? 'bg-green-600/90 text-white' : 
        item.type === 'error' ? 'bg-red-600/90 text-white' : 
        'bg-blue-600/90 text-white'}
    `}>
      <div className="flex items-start gap-3 px-5 py-4">
        <div className="mt-0.5 shrink-0">
            {item.type === 'success' ? <CheckCircle size={20} /> : 
             item.type === 'error' ? <AlertCircle size={20} /> : 
             <Info size={20} />}
        </div>
        <div className="flex-1 min-w-0">
            <p className="font-medium text-sm leading-snug break-words">{item.message}</p>
        </div>
        <button onClick={handleClose} className="shrink-0 opacity-70 hover:opacity-100 transition-opacity p-0.5">
          <X size={18} />
        </button>
      </div>
      
      {/* Timer Progress Bar */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-black/20">
         <div 
            className="h-full bg-white/90 origin-left"
            style={{ animation: `shrink ${duration}ms linear forwards` }}
         />
      </div>
    </div>
  );
};

export const Toast: React.FC = () => {
  const { toasts } = useAppSelector(state => state.ui);
  const isCartOpen = useAppSelector(state => state.cart.isOpen);
  const isWishlistOpen = useAppSelector(state => state.wishlist.isOpen);

  const isSidebarOpen = isCartOpen || isWishlistOpen;

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      <style>{`
        @keyframes shrink {
          from { transform: scaleX(1); }
          to { transform: scaleX(0); }
        }
      `}</style>
      
      <div className={`pointer-events-auto flex flex-col gap-3 items-end w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isSidebarOpen ? 'translate-x-[-20px] md:translate-x-[-460px]' : 'translate-x-0'}`}>
        {toasts.map(item => (
          <SingleToast key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
};