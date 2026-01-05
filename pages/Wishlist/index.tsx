import React from 'react';
import { useAppSelector, useSeo } from '../../hooks/useCustomHooks';
import { ProductCard } from '../../components/molecules/ProductCard';
import { Text } from '../../components/atoms/Text';

export const Wishlist: React.FC = () => {
  const { items } = useAppSelector(state => state.wishlist);
  
  useSeo({
    title: 'My Wishlist | Atomic Store',
    description: 'View your saved items.'
  });

  return (
    <div className="min-h-screen pt-40 pb-20 px-4 bg-gray-50 animate-fade-in">
      <div className="container mx-auto max-w-6xl">
        <Text variant="h1" className="mb-8 text-center">My Wishlist</Text>
        
        {items.length === 0 ? (
          <div className="text-center text-gray-500">Your wishlist is empty.</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {items.map(product => (
              <div key={product.id} className="h-80">
                <ProductCard product={product} simple />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};