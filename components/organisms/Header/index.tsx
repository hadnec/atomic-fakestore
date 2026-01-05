import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Heart, Globe, Menu, X, Clock, Sun, Moon, User as UserIcon, LogOut, Package, LayoutDashboard } from 'lucide-react';
import { useGetAllProductsQuery, useGetAllCategoriesQuery, useGetProductsByCategoryQuery, productsApi } from '../../../store/api';
import { useAppSelector, useAppDispatch } from '../../../hooks/useCustomHooks';
import { addSearchTerm, addProductVisit } from '../../../store/searchSlice';
import { toggleCart } from '../../../store/cartSlice';
import { toggleTheme, setRegion } from '../../../store/themeSlice';
import { toggleWishlistSidebar } from '../../../store/wishlistSlice';
import { deleteProfile } from '../../../store/userSlice';
import { Text } from '../../atoms/Text';
import { ProductCard } from '../../molecules/ProductCard';
import { useDebounce } from '../../../hooks/useDebounce';
import { Product, LOYALTY_TIERS } from '../../../types';
import { useFocusTrap } from '../../../hooks/useFocusTrap';

const REGIONS = [
  'USA', 'Canada', 'UK', 'Germany', 'France', 
  'Japan', 'Australia', 'China', 'Brazil', 'India',
  'South Korea', 'Italy'
];

export const Header: React.FC = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const debouncedSearchTerm = useDebounce(inputValue, 300);
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isRegionOpen, setIsRegionOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  
  const navigate = useNavigate();
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const dispatch = useAppDispatch();

  // Prefetch hook
  const prefetchCategory = productsApi.usePrefetch('getProductsByCategory');

  const { data: products } = useGetAllProductsQuery();
  const { data: categories } = useGetAllCategoriesQuery();
  const { history, visitedProducts } = useAppSelector((state) => state.search);
  const { items: wishlistItems, isOpen: isWishlistOpen } = useAppSelector((state) => state.wishlist);
  const cartCount = useAppSelector((state) => state.cart.items.reduce((acc, item) => acc + item.quantity, 0));
  const { isDark, region } = useAppSelector((state) => state.theme);
  const { profile } = useAppSelector((state) => state.user);

  const filteredProducts = debouncedSearchTerm && products
    ? products.filter(p => p.title.toLowerCase().includes(debouncedSearchTerm.toLowerCase()))
    : [];

  // Focus Trap for Search
  useFocusTrap(searchRef, isSearchOpen);

  useEffect(() => {
    if (isSearchOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isSearchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      dispatch(addSearchTerm(inputValue));
      navigate(`/search?q=${encodeURIComponent(inputValue)}`);
      setIsSearchOpen(false);
      setInputValue("");
    }
  };

  const handleProductClick = (product: Product | { id: number; title: string; image: string; timestamp?: number }) => {
    dispatch(addProductVisit({
      id: product.id,
      title: product.title,
      image: product.image,
      timestamp: Date.now()
    }));
    setInputValue("");
    navigate(`/product/${product.id}`);
    setIsSearchOpen(false);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') setIsSearchOpen(false);
  };

  // Helper for interactive elements A11y
  const handleKeyDown = (e: React.KeyboardEvent, callback: () => void) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      callback();
    }
  };

  const handleProfileClick = () => {
    if (!profile) {
      navigate('/profile');
    } else {
      setIsProfileMenuOpen(!isProfileMenuOpen);
    }
  };

  const currentTier = profile ? LOYALTY_TIERS.find(t => t.level === profile.level) : null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      {/* Top Bar */}
      <div className="h-9 bg-neutral-800/80 backdrop-blur-xl dark:bg-white/5 text-white flex items-center justify-center text-[10px] font-semibold tracking-widest uppercase transition-colors duration-500 border-b border-white/5 shadow-md">
        {profile ? `Welcome back, ${profile.name} | Level ${profile.level} ${currentTier?.label}` : 'Free shipping on orders over $50'}
      </div>

      {/* Main Header */}
      <header className="relative z-50 bg-gray-200/40 dark:bg-neutral-900/40 backdrop-blur-3xl border-b border-white/10 shadow-sm transition-all duration-500">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          
          {/* Left: Categories & Search Trigger */}
          <div className="flex items-center gap-6 flex-1 h-full">
             <div 
                className="group static h-full flex items-center"
                onMouseEnter={() => setIsMenuOpen(true)}
                onMouseLeave={() => setIsMenuOpen(false)}
             >
               <div 
                  className="flex items-center gap-2 cursor-pointer py-2 text-slate-900 dark:text-white hover:text-slate-600 dark:hover:text-gray-300 transition-colors" 
                  role="button" 
                  tabIndex={0}
                  aria-label="Open Categories Menu"
                  aria-expanded={isMenuOpen}
                  onKeyDown={(e) => handleKeyDown(e, () => setIsMenuOpen(!isMenuOpen))}
                >
                 <Menu size={20} strokeWidth={1.5} />
                 <span className="font-medium text-sm">Shop</span>
               </div>
               
               {/* Mega Menu */}
               {isMenuOpen && (
                 <div className="absolute top-full left-0 w-full bg-white/90 dark:bg-black/90 backdrop-blur-3xl shadow-2xl p-12 grid grid-cols-4 gap-8 animate-fade-in border-t border-gray-100 dark:border-white/10">
                    {categories?.map(cat => (
                      <Link 
                        key={cat} 
                        to={`/category/${cat}`}
                        className="text-slate-600 dark:text-gray-300 hover:text-black dark:hover:text-white capitalize text-xl font-medium block p-2 rounded transition-colors"
                        onClick={() => setIsMenuOpen(false)}
                        onMouseEnter={() => prefetchCategory(cat)} // Prefetch on hover
                      >
                        {cat}
                      </Link>
                    ))}
                 </div>
               )}
             </div>

             {/* Search Trigger */}
             <button 
                onClick={() => setIsSearchOpen(true)}
                className={`p-2 text-slate-900 dark:text-white hover:text-slate-600 dark:hover:text-gray-300 transition-all ${isSearchOpen ? 'opacity-0 pointer-events-none w-0 p-0' : 'opacity-100 w-auto'}`}
                aria-label="Open Search"
             >
               <Search size={20} strokeWidth={1.5} />
             </button>
          </div>

          {/* Center: Logo */}
          <div className={`flex-1 text-center transition-opacity duration-200 ${isSearchOpen ? 'opacity-0 hidden md:block' : 'opacity-100'}`}>
            <Link to="/" className="text-xl font-bold tracking-tight text-slate-900 dark:text-white" aria-label="Atomic Store Home">AtomicStore</Link>
          </div>

          {/* Right: Icons */}
          <div className="flex items-center gap-6 flex-1 justify-end text-slate-900 dark:text-white">
             
             <button onClick={() => dispatch(toggleTheme())} className="hover:text-slate-600 dark:hover:text-gray-300 transition-colors" aria-label="Toggle Theme">
                {isDark ? <Sun size={20} strokeWidth={1.5} /> : <Moon size={20} strokeWidth={1.5} />}
             </button>

             {/* Profile Icon with Dropdown */}
             <div className="relative">
               <button 
                  onClick={handleProfileClick}
                  className="hover:text-slate-600 dark:hover:text-gray-300 transition-colors flex items-center justify-center"
                  aria-label="User Profile"
               >
                  <UserIcon size={20} strokeWidth={1.5} className={profile ? 'text-accent dark:text-blue-400' : ''} />
               </button>
               
               {isProfileMenuOpen && profile && (
                 <>
                   <div className="fixed inset-0 z-40" onClick={() => setIsProfileMenuOpen(false)}></div>
                   <div className="absolute right-0 top-full mt-4 w-64 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-white/10 z-50 p-2 animate-scale-up origin-top-right">
                      <div className="p-4 border-b border-gray-100 dark:border-white/5 mb-2">
                        <p className="font-bold text-slate-900 dark:text-white truncate">{profile.name}</p>
                        <p className="text-xs text-gray-500 truncate">{profile.email}</p>
                        <div className="mt-2 text-xs font-semibold text-accent uppercase tracking-wide">
                           Level {profile.level} {currentTier?.label}
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => { navigate('/profile'); setIsProfileMenuOpen(false); }}
                        className="w-full text-left flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors text-sm"
                      >
                         <LayoutDashboard size={16} /> Dashboard
                      </button>
                      
                      <button 
                        onClick={() => { navigate('/profile'); setIsProfileMenuOpen(false); }}
                        className="w-full text-left flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors text-sm"
                      >
                         <Package size={16} /> My Orders
                      </button>

                      <button 
                        onClick={() => { 
                          dispatch(deleteProfile()); 
                          setIsProfileMenuOpen(false); 
                          navigate('/');
                        }}
                        className="w-full text-left flex items-center gap-3 p-3 rounded-xl hover:bg-red-50 text-red-500 hover:text-red-600 dark:hover:bg-red-900/10 transition-colors text-sm mt-1"
                      >
                         <LogOut size={16} /> Sign Out
                      </button>
                   </div>
                 </>
               )}
             </div>

             <button 
               onClick={() => dispatch(toggleWishlistSidebar(!isWishlistOpen))} 
               className="relative hover:text-slate-600 dark:hover:text-gray-300 transition-colors"
               aria-label="View Wishlist"
             >
               <Heart size={20} strokeWidth={1.5} />
               {wishlistItems.length > 0 && (
                 <span className="absolute -top-1 -right-1 w-3 h-3 bg-black dark:bg-white text-white dark:text-black text-[8px] flex items-center justify-center rounded-full">
                   {wishlistItems.length}
                 </span>
               )}
             </button>

             <button 
               onClick={() => setIsRegionOpen(true)}
               className="flex items-center gap-1 cursor-pointer hover:text-slate-600 dark:hover:text-gray-300 transition-colors"
               aria-label="Change Region"
             >
               <Globe size={18} strokeWidth={1.5} />
               <span className="text-xs font-semibold">{region}</span>
             </button>

             <button 
                className="hover:text-slate-600 dark:hover:text-gray-300 cursor-pointer transition-colors relative"
                onClick={() => dispatch(toggleCart(true))}
                aria-label="Open Cart"
             >
                <ShoppingCart size={20} strokeWidth={1.5} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-black dark:bg-white text-white dark:text-black text-[8px] flex items-center justify-center rounded-full">
                    {cartCount}
                  </span>
                )}
             </button>
          </div>
        </div>

        {/* Search Flyout with Focus Trap behavior */}
        {isSearchOpen && (
          <div 
            ref={searchRef} 
            className="absolute top-0 left-0 w-full h-[calc(100vh-36px)] bg-white/95 dark:bg-black/95 backdrop-blur-3xl z-50 flex flex-col animate-fade-in"
            onKeyDown={handleSearchKeyDown}
            role="dialog"
            aria-modal="true"
            aria-label="Search"
          >
            <div className="h-20 flex items-center px-6 border-b border-gray-100 dark:border-white/10">
                <Search className="text-gray-400 ml-2 flex-shrink-0" size={20} />
                <form onSubmit={handleSearchSubmit} className="flex-1 mx-4 flex items-center">
                  <input 
                      ref={searchInputRef}
                      type="text" 
                      placeholder="Search products..." 
                      className="w-full bg-transparent outline-none text-xl text-center placeholder-gray-400 font-light dark:text-white leading-normal h-full"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      aria-label="Search Query"
                  />
                </form>
                <button onClick={() => setIsSearchOpen(false)} className="p-2 bg-gray-100 dark:bg-white/10 rounded-full hover:bg-gray-200 dark:hover:bg-white/20 transition-colors flex-shrink-0" aria-label="Close Search">
                  <X size={20} className="text-slate-900 dark:text-white" />
                </button>
            </div>

            {/* Search Results / History Dropdown */}
            <div className="flex-1 overflow-y-auto bg-transparent">
              <div className="container mx-auto p-8 max-w-5xl">
                
                {!inputValue && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    {history.length > 0 && (
                      <div>
                         <Text variant="label" className="mb-4 text-gray-400">Recent Searches</Text>
                         <div className="space-y-1">
                           {history.map((h, idx) => (
                             <div 
                                key={idx} 
                                onClick={() => setInputValue(h.term)} 
                                onKeyDown={(e) => handleKeyDown(e, () => setInputValue(h.term))}
                                className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer rounded-xl transition-colors group" 
                                role="button" 
                                tabIndex={0}
                              >
                               <Clock size={16} className="text-gray-400 group-hover:text-black dark:group-hover:text-white"/>
                               <span className="text-lg font-light dark:text-gray-300">{h.term}</span>
                             </div>
                           ))}
                         </div>
                      </div>
                    )}
                    {visitedProducts.length > 0 && (
                      <div>
                        <Text variant="label" className="mb-4 text-gray-400">Recently Viewed</Text>
                        <div className="space-y-4">
                          {visitedProducts.map(p => (
                            <div 
                              key={p.timestamp} 
                              onClick={() => handleProductClick(p)} 
                              onKeyDown={(e) => handleKeyDown(e, () => handleProductClick(p))}
                              className="flex items-center gap-4 cursor-pointer group p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5" 
                              role="button" 
                              tabIndex={0}
                            >
                               <div className="w-12 h-12 bg-white rounded-lg p-1 border border-gray-100">
                                   <img src={p.image} alt="" className="w-full h-full object-contain" />
                               </div>
                               <span className="group-hover:text-accent transition-colors font-medium dark:text-white">{p.title}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {inputValue && (
                  <div>
                    {filteredProducts.length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {filteredProducts.slice(0, 4).map(p => (
                          <div key={p.id} className="h-72">
                             <ProductCard product={p} simple onClick={() => handleProductClick(p)} />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-20">
                        <Text variant="h3" className="text-gray-400 font-light">No products found for "{inputValue}"</Text>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Region Modal */}
        {isRegionOpen && createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md animate-fade-in">
            <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-2xl p-8 rounded-3xl shadow-2xl max-w-3xl w-full border border-white/50 dark:border-white/10 m-4">
              <div className="flex justify-between items-center mb-6">
                <Text variant="h2">Select Region</Text>
                <button onClick={() => setIsRegionOpen(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors" aria-label="Close Region Modal">
                  <X className="dark:text-white" />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {REGIONS.map(r => (
                  <button 
                    key={r}
                    onClick={() => {
                      dispatch(setRegion(r));
                      setIsRegionOpen(false);
                    }}
                    className={`p-4 rounded-2xl text-left transition-all duration-300 border ${region === r ? 'bg-black text-white dark:bg-white dark:text-black border-transparent' : 'bg-white/50 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 border-gray-100 dark:border-white/5'}`}
                  >
                    <span className="font-medium">{r}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}
      </header>

      {/* Backdrop Blur when Menu Open */}
      <div className={`fixed inset-0 top-[100px] bg-black/20 backdrop-blur-sm z-40 transition-opacity duration-500 pointer-events-none ${isMenuOpen ? 'opacity-100' : 'opacity-0'}`} />
    </div>
  );
};
