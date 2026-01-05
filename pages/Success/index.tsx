import React, { useEffect } from 'react';
import { Link, useLocation, Navigate } from 'react-router-dom';
import { Text } from '../../components/atoms/Text';
import { Button } from '../../components/atoms/Button';
import { Confetti } from '../../components/atoms/Confetti';
import { CheckCircle, ShoppingBag, ArrowRight } from 'lucide-react';
import { useSeo, useAppDispatch } from '../../hooks/useCustomHooks';
import { clearCart } from '../../store/cartSlice';

export const Success: React.FC = () => {
  useSeo({ title: 'Order Confirmed | Atomic Store' });
  const location = useLocation();
  const dispatch = useAppDispatch();
  const state = location.state as { orderId: string } | null;

  // Scroll to top on mount and clear cart if order is present
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    
    if (state?.orderId) {
       dispatch(clearCart());
    }
  }, [dispatch, state?.orderId]);

  if (!state?.orderId) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen pt-32 pb-20 px-4 flex items-center justify-center relative overflow-hidden">
      <Confetti />
      
      <div className="relative z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-3xl p-8 md:p-16 rounded-[3rem] shadow-2xl border border-white/50 dark:border-white/10 text-center max-w-2xl w-full animate-scale-up">
        <div className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-8 text-green-600 dark:text-green-400 animate-pulse-fast">
          <CheckCircle size={48} strokeWidth={2} />
        </div>

        <Text variant="caption" className="text-gray-500 mb-2 uppercase tracking-widest">Payment Successful</Text>
        <Text variant="h1" className="mb-6 text-4xl md:text-5xl">Thanks for your order!</Text>
        
        <Text variant="body" className="text-gray-600 dark:text-gray-300 text-lg mb-8 max-w-lg mx-auto">
          We've received your order and will begin processing it right away. You will receive an email confirmation shortly.
        </Text>

        <div className="bg-gray-50 dark:bg-white/5 p-6 rounded-2xl mb-10 inline-block min-w-[200px]">
          <Text variant="caption" className="text-gray-400 mb-1">Order Number</Text>
          <Text variant="h2" className="font-mono tracking-wider">{state.orderId}</Text>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
           <Link to="/">
             <Button variant="outline" className="w-full sm:w-auto">
               <ArrowRight size={18} className="rotate-180" />
               Back to Home
             </Button>
           </Link>
           <Link to="/products">
             <Button className="w-full sm:w-auto dark:bg-white dark:text-black">
               Continue Shopping
               <ShoppingBag size={18} />
             </Button>
           </Link>
        </div>
      </div>
    </div>
  );
};