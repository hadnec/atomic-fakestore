import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useAppDispatch } from '../../../hooks/useCustomHooks';
import { showToast } from '../../../store/uiSlice';
import { X } from 'lucide-react';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const dispatch = useAppDispatch();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email) {
      dispatch(showToast({ message: 'Please enter your email address.', type: 'error' }));
      return;
    }
    
    if (!emailRegex.test(email)) {
      dispatch(showToast({ message: 'Please enter a valid email address.', type: 'error' }));
      return;
    }

    dispatch(showToast({ message: 'Successfully subscribed to newsletter!', type: 'success' }));
    setEmail('');
  };

  const modalContent: Record<string, React.ReactNode> = {
    FAQ: (
      <div className="space-y-4">
        <div className="bg-gray-50 dark:bg-white/5 p-5 rounded-2xl">
          <h3 className="font-semibold mb-2 text-slate-900 dark:text-white">How can I track my order?</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">Once your order ships, we will send you an email with a tracking number and link. You can also check your status in your account dashboard.</p>
        </div>
        <div className="bg-gray-50 dark:bg-white/5 p-5 rounded-2xl">
          <h3 className="font-semibold mb-2 text-slate-900 dark:text-white">What payment methods are accepted?</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">We accept all major credit cards (Visa, MasterCard, AMEX), PayPal, and Apple Pay for secure transactions.</p>
        </div>
        <div className="bg-gray-50 dark:bg-white/5 p-5 rounded-2xl">
          <h3 className="font-semibold mb-2 text-slate-900 dark:text-white">Do you ship internationally?</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">Yes, we ship to over 50 countries worldwide including North America, Europe, and parts of Asia.</p>
        </div>
      </div>
    ),
    Shipping: (
      <div className="space-y-6">
         <div className="p-5 border border-gray-200 dark:border-white/10 rounded-2xl bg-white dark:bg-white/5">
            <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-slate-900 dark:text-white">Standard Shipping</span>
                <span className="font-bold text-green-600 dark:text-green-400">Free</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">5-7 Business Days. Available for all orders over $50.</p>
         </div>
         <div className="p-5 border border-gray-200 dark:border-white/10 rounded-2xl bg-white dark:bg-white/5">
            <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-slate-900 dark:text-white">Express Shipping</span>
                <span className="font-bold text-slate-900 dark:text-white">$15.00</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">2-3 Business Days. Prioritized handling and tracking.</p>
         </div>
         <p className="text-xs text-gray-500 dark:text-gray-500 text-center mt-4">Please note that delivery times may vary during public holidays and peak seasons.</p>
      </div>
    ),
    Returns: (
      <div className="space-y-5 text-gray-600 dark:text-gray-400 leading-relaxed">
         <p>We want you to be completely happy with your purchase. If you aren't, we offer a <span className="font-semibold text-slate-900 dark:text-white">30-day return policy</span> for all unused items in their original packaging.</p>
         
         <div className="bg-gray-50 dark:bg-white/5 p-5 rounded-2xl">
            <h4 className="font-bold text-slate-900 dark:text-white mb-3">How to return:</h4>
            <ol className="list-decimal list-inside space-y-2 text-sm">
                <li>Log in to your account and go to "My Orders".</li>
                <li>Select the item you wish to return and choose a reason.</li>
                <li>Print the prepaid shipping label provided.</li>
                <li>Drop off the package at the nearest carrier location.</li>
            </ol>
         </div>
         
         <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl text-blue-800 dark:text-blue-200 text-sm border border-blue-100 dark:border-blue-900/30">
            Refunds are processed within 5-7 business days after we receive your return at our warehouse.
         </div>
      </div>
    )
  };

  return (
    <>
      <footer className="bg-gray-900 text-white py-12 mt-20">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-bold text-lg mb-4">ATOMIC STORE</h3>
            <p className="text-gray-400 text-sm">The best fake products on the internet.</p>
          </div>
          <div>
             <h4 className="font-bold mb-4">Shop</h4>
             <ul className="space-y-2 text-gray-400 text-sm">
               <li><Link to="/products" className="hover:text-white transition-colors">All Products</Link></li>
               <li><Link to="/" className="hover:text-white transition-colors">Featured</Link></li>
               <li><Link to="/category/electronics" className="hover:text-white transition-colors">Trending</Link></li>
             </ul>
          </div>
          <div>
             <h4 className="font-bold mb-4">Support</h4>
             <ul className="space-y-2 text-gray-400 text-sm">
               <li><button onClick={() => setActiveModal('FAQ')} className="hover:text-white transition-colors text-left w-full">FAQ</button></li>
               <li><button onClick={() => setActiveModal('Shipping')} className="hover:text-white transition-colors text-left w-full">Shipping</button></li>
               <li><button onClick={() => setActiveModal('Returns')} className="hover:text-white transition-colors text-left w-full">Returns</button></li>
             </ul>
          </div>
          <div>
             <h4 className="font-bold mb-4">Newsletter</h4>
             <form onSubmit={handleSubscribe}>
               <input 
                  className="w-full bg-gray-800 border border-gray-700 p-2 rounded text-sm mb-2 text-white outline-none focus:border-gray-500 transition-colors" 
                  placeholder="Email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
               />
               <button type="submit" className="w-full bg-white text-black font-bold py-2 rounded text-sm hover:bg-gray-200 transition-colors">Subscribe</button>
             </form>
          </div>
        </div>
      </footer>

      {activeModal && createPortal(
        <div 
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md animate-fade-in p-4"
            onClick={() => setActiveModal(null)}
        >
            <div 
                className="bg-white dark:bg-gray-900 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-white/20 dark:border-white/10 transform transition-all animate-scale-up"
                onClick={e => e.stopPropagation()}
            >
                <div className="p-6 border-b border-gray-100 dark:border-white/10 flex justify-between items-center bg-gray-50/80 dark:bg-white/5 backdrop-blur-sm">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">{activeModal}</h2>
                    <button 
                        onClick={() => setActiveModal(null)}
                        className="p-2 bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/20 rounded-full transition-colors text-slate-600 dark:text-gray-300"
                    >
                        <X size={20} />
                    </button>
                </div>
                <div className="p-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                    {modalContent[activeModal]}
                </div>
            </div>
        </div>,
        document.body
      )}
    </>
  );
};
