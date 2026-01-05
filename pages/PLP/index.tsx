import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useGetProductsByCategoryQuery, useGetAllProductsQuery } from '../../store/api';
import { ProductCard } from '../../components/molecules/ProductCard';
import { ProductCardSkeleton } from '../../components/atoms/Skeleton';
import { Text } from '../../components/atoms/Text';
import { Button } from '../../components/atoms/Button';
import { useSeo } from '../../hooks/useCustomHooks';
import { Product } from '../../types';
import { SlidersHorizontal, AlertTriangle } from 'lucide-react';
import { UI_CONSTANTS } from '../../constants';

type SortOption = 'popular' | 'priceAsc' | 'priceDesc' | 'rating';

export const PLP: React.FC = () => {
  const { category } = useParams<{ category: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  
  const page = Number(searchParams.get('page')) || 1;
  const sortBy = (searchParams.get('sort') as SortOption) || 'popular';
  const minPrice = Number(searchParams.get('minPrice')) || UI_CONSTANTS.MIN_PRICE_DEFAULT;
  const maxPrice = Number(searchParams.get('maxPrice')) || UI_CONSTANTS.MAX_PRICE_DEFAULT;
  const minRating = Number(searchParams.get('rating')) || 0;

  const updateFilter = (key: string, value: string | number) => {
    searchParams.set('page', '1');
    searchParams.set(key, String(value));
    setSearchParams(searchParams);
  };

  const title = category ? `${category.charAt(0).toUpperCase() + category.slice(1)} | Atomic Store` : 'Products | Atomic Store';
  const description = category ? `Browse our wide selection of ${category} at Atomic Store.` : 'Browse all our premium products.';

  useSeo({ title, description });
  
  const { data: catProducts, isFetching: isCatFetching, isError: isCatError, refetch: refetchCat } = useGetProductsByCategoryQuery(category || '', { skip: !category });
  const { data: allProducts, isFetching: isAllFetching, isError: isAllError, refetch: refetchAll } = useGetAllProductsQuery(undefined, { skip: !!category });

  const products = category ? catProducts : allProducts;
  const isLoading = isCatFetching || isAllFetching;
  const isError = category ? isCatError : isAllError;
  const refetch = category ? refetchCat : refetchAll;

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    let result = [...products];
    result = result.filter(p => p.price >= minPrice && p.price <= maxPrice);
    result = result.filter(p => p.rating.rate >= minRating);
    switch (sortBy) {
      case 'priceAsc': result.sort((a, b) => a.price - b.price); break;
      case 'priceDesc': result.sort((a, b) => b.price - a.price); break;
      case 'rating': result.sort((a, b) => b.rating.rate - a.rating.rate); break;
      default: break;
    }
    return result;
  }, [products, sortBy, minPrice, maxPrice, minRating]);

  const totalPages = Math.ceil(filteredProducts.length / UI_CONSTANTS.ITEMS_PER_PAGE);
  const startIndex = (page - 1) * UI_CONSTANTS.ITEMS_PER_PAGE;
  const currentProducts = filteredProducts.slice(startIndex, startIndex + UI_CONSTANTS.ITEMS_PER_PAGE);

  const handleClearFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  if (isError) {
    return (
        <div className="min-h-screen pt-36 pb-20 flex flex-col items-center justify-center px-4">
            <div className="p-4 bg-red-50 dark:bg-red-900/10 rounded-full mb-4 text-red-500">
                <AlertTriangle size={48} />
            </div>
            <Text variant="h2" className="mb-2">Oops! Something went wrong.</Text>
            <Text variant="body" className="text-gray-500 mb-6 text-center">We couldn't load the products. Please check your connection and try again.</Text>
            <Button onClick={refetch} className="bg-black text-white dark:bg-white dark:text-black">
                Try Again
            </Button>
        </div>
    );
  }

  return (
    <div className="min-h-screen pt-36 pb-20 animate-fade-in bg-gray-50 dark:bg-[#0d0d0d]">
      <div className="container mx-auto px-4">
        
        <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
          <div>
            <Text variant="h1" className="capitalize mb-2">{category || 'All Products'}</Text>
            <Text variant="caption">{filteredProducts.length} items found</Text>
          </div>
          
          <div className="flex items-center gap-4">
            <select 
              value={sortBy} 
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="bg-white text-slate-900 dark:bg-neutral-900 dark:text-white border border-gray-200 dark:border-white/10 rounded-full px-4 py-2 text-sm outline-none focus:border-black dark:focus:border-white transition-colors cursor-pointer"
            >
              <option value="popular">Most Popular</option>
              <option value="priceAsc">Price: Low to High</option>
              <option value="priceDesc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>

            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2 rounded-full border transition-colors flex items-center gap-2 px-4 ${showFilters ? 'bg-black text-white border-black' : 'bg-white border-gray-200 dark:bg-white/10 dark:border-white/10 dark:text-white'}`}
            >
               <SlidersHorizontal size={18} />
               <span className="text-sm font-medium hidden md:inline">Filters</span>
            </button>
          </div>
        </div>

        {/* Filters Panel */}
        <div className={`mb-8 overflow-hidden transition-all duration-500 ease-in-out ${showFilters ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
           <div className="bg-white dark:bg-white/5 p-6 rounded-3xl border border-gray-200 dark:border-white/10 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                 <div className="flex justify-between mb-2">
                   <Text variant="label">Price Range</Text>
                   <span className="text-sm font-mono dark:text-white">${minPrice} - ${maxPrice}</span>
                 </div>
                 <input 
                   type="range" 
                   min="0" 
                   max="1000" 
                   step="10"
                   value={maxPrice}
                   onChange={(e) => updateFilter('maxPrice', e.target.value)}
                   className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 text-black dark:text-white"
                 />
                 <div className="flex gap-4 mt-2">
                   <input 
                      type="number" 
                      value={minPrice} 
                      onChange={e => updateFilter('minPrice', e.target.value)}
                      className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/20 dark:border-white/10 dark:text-white text-sm"
                      placeholder="Min"
                   />
                   <input 
                      type="number" 
                      value={maxPrice} 
                      onChange={e => updateFilter('maxPrice', e.target.value)}
                      className="w-full p-2 border rounded-lg bg-gray-50 dark:bg-black/20 dark:border-white/10 dark:text-white text-sm"
                      placeholder="Max"
                   />
                 </div>
              </div>

              <div>
                 <Text variant="label" className="mb-4 block">Minimum Rating</Text>
                 <div className="flex gap-2">
                    {[4, 3, 2, 1].map(star => (
                       <button
                         key={star}
                         onClick={() => updateFilter('rating', minRating === star ? 0 : star)}
                         className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${minRating === star ? 'bg-black text-white border-black dark:bg-white dark:text-black' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50 dark:bg-white/5 dark:text-gray-300 dark:border-white/10'}`}
                       >
                         {star}+ ★
                       </button>
                    ))}
                 </div>
              </div>
           </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-12">
          {isLoading ? (
             Array.from({ length: 8 }).map((_, i) => (
               <div key={i} className="h-[450px]">
                 <ProductCardSkeleton />
               </div>
             ))
          ) : filteredProducts.length > 0 ? (
             currentProducts.map((product: Product) => (
               <div key={product.id} className="h-[450px]">
                 <ProductCard product={product} />
               </div>
             ))
          ) : (
            <div className="col-span-full text-center py-20">
               <Text variant="h3" className="text-gray-400">No products found matching your filters.</Text>
               <button onClick={handleClearFilters} className="mt-4 text-accent hover:underline">Clear Filters</button>
            </div>
          )}
        </div>

        {/* Numbered Pagination */}
        {!isLoading && totalPages > 1 && (
          <div className="flex justify-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => {
                  updateFilter('page', p);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`w-10 h-10 flex items-center justify-center rounded transition-colors border ${
                  page === p
                    ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white'
                    : 'bg-white text-black border-gray-200 hover:bg-gray-100 dark:bg-white/5 dark:text-white dark:border-white/10 dark:hover:bg-white/10'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};