import React from 'react';
import { useLocation } from 'react-router-dom';
import { useGetAllProductsQuery } from '../../store/api';
import { ProductCard } from '../../components/molecules/ProductCard';
import { Text } from '../../components/atoms/Text';
import { useSeo } from '../../hooks/useCustomHooks';
import { Search } from 'lucide-react';

export const SearchResults: React.FC = () => {
  const location = useLocation();
  const query = new URLSearchParams(location.search).get('q') || '';
  const { data: products, isLoading } = useGetAllProductsQuery();
  
  useSeo({
    title: query ? `Results for "${query}" | Atomic Store` : 'Search | Atomic Store'
  });

  const results = products?.filter(p => 
    p.title.toLowerCase().includes(query.toLowerCase()) ||
    p.category.toLowerCase().includes(query.toLowerCase())
  ) || [];

  if (!query) {
    return (
      <div className="min-h-screen pt-40 pb-20 px-4 bg-gray-50 dark:bg-[#0d0d0d] animate-fade-in flex items-center justify-center">
        <div className="text-center">
           <div className="w-20 h-20 bg-gray-100 dark:bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6">
             <Search size={32} className="text-gray-400" />
           </div>
           <Text variant="h2" className="mb-2 text-gray-600 dark:text-gray-300">Start searching</Text>
           <Text variant="body" className="text-gray-400">Enter a keyword to find products</Text>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-40 pb-20 px-4 bg-gray-50 dark:bg-[#0d0d0d] animate-fade-in">
      <div className="container mx-auto">
        <Text variant="h2" className="mb-8">Results for: "{query}"</Text>
        
        {isLoading ? (
          <div className="dark:text-white">Loading...</div>
        ) : results.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {results.map(p => (
              <div key={p.id} className="h-[400px]">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Text variant="h3" className="text-gray-400 mb-4">No products found</Text>
            <p className="text-gray-500 dark:text-gray-500">Try checking your spelling or use different keywords.</p>
          </div>
        )}
      </div>
    </div>
  );
};