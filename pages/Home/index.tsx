import React from 'react';
import { useGetAllProductsQuery } from '../../store/api';
import { ProductSlider } from '../../components/organisms/ProductSlider';
import { ProductCard } from '../../components/molecules/ProductCard';
import { Text } from '../../components/atoms/Text';
import { AtomImage } from '../../components/atoms/Image';
import { Button } from '../../components/atoms/Button';
import { Link } from 'react-router-dom';
import { useSeo } from '../../hooks/useCustomHooks';
import { AlertTriangle } from 'lucide-react';

export const Home: React.FC = () => {
  useSeo({
    title: 'Atomic Store | Premium Fake Goods',
    description: 'Discover the latest in electronics, jewelry, and fashion at Atomic Store. High quality fake products delivered fast.',
  });

  const { data: products, isLoading, isError, refetch } = useGetAllProductsQuery();

  if (isError) {
    return (
        <div className="h-screen flex flex-col items-center justify-center dark:text-white">
            <div className="p-4 bg-red-50 dark:bg-red-900/10 rounded-full mb-4 text-red-500">
                <AlertTriangle size={48} />
            </div>
            <Text variant="h2" className="mb-4">Unable to load products</Text>
            <Button onClick={refetch} className="bg-black text-white dark:bg-white dark:text-black">
                Try Again
            </Button>
        </div>
    );
  }

  if (isLoading || !products) return <div className="h-screen flex items-center justify-center dark:text-white">Loading...</div>;

  const electronics = products.filter(p => p.category === 'electronics');
  const jewelry = products.filter(p => p.category === 'jewelery');
  const mens = products.filter(p => p.category === "men's clothing");
  const womens = products.filter(p => p.category === "women's clothing");

  return (
    <div className="animate-fade-in pb-20">
      {/* Hero Section */}
      <section className="h-[90vh] relative flex items-center justify-center overflow-hidden rounded-b-[3rem] shadow-2xl mx-2 mt-32 border-b border-white/10">
        <div className="absolute inset-0 z-0">
           {electronics[0] && <AtomImage src={electronics[0].image} fit="cover" className="opacity-90 dark:opacity-60" />}
           <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        </div>
        <div className="relative z-10 text-center p-4 max-w-3xl animate-slide-down">
          <Text variant="h1" color="light" className="mb-6 text-6xl md:text-8xl tracking-tighter drop-shadow-2xl">Summer Note.</Text>
          <Text variant="h3" color="light" className="mb-10 font-light text-2xl opacity-90 drop-shadow-lg">The new standard in style and performance.</Text>
          <Link to="/category/electronics">
            <Button className="mx-auto px-8 py-4 text-lg rounded-full bg-black text-white hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-200 border-0 shadow-2xl transition-colors">
                Shop Electronics
            </Button>
          </Link>
        </div>
      </section>

      {/* First Slider */}
      <section className="py-24">
        <div className="container mx-auto px-6 mb-10 flex justify-between items-end">
          <Text variant="h2">Trending now.</Text>
          <Link to="/category/electronics" className="text-accent hover:underline dark:text-blue-400">See all</Link>
        </div>
        <ProductSlider products={electronics} />
      </section>

      {/* Split Banner */}
      <section className="h-screen flex flex-col md:flex-row gap-2 px-2">
        <div className="flex-1 relative rounded-[2rem] overflow-hidden group border border-white/10">
          {mens[0] && <AtomImage src={mens[0].image} fit="cover" className="transition-transform duration-1000 group-hover:scale-105 dark:opacity-80" />}
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 hover:bg-black/50 transition-colors backdrop-blur-[2px]">
            <Text variant="h2" color="light" className="font-bold text-4xl mb-4 drop-shadow-md">Men</Text>
            <Link to="/category/men's clothing">
                 <Button className="bg-black text-white hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-200 shadow-lg border-none backdrop-blur-sm px-8 transition-colors">View Collection</Button>
            </Link>
          </div>
        </div>
        <div className="flex-1 relative rounded-[2rem] overflow-hidden group border border-white/10">
           {womens[0] && <AtomImage src={womens[0].image} fit="cover" className="transition-transform duration-1000 group-hover:scale-105 dark:opacity-80" />}
           <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 hover:bg-black/50 transition-colors backdrop-blur-[2px]">
             <Text variant="h2" color="light" className="font-bold text-4xl mb-4 drop-shadow-md">Women</Text>
             <Link to="/category/women's clothing">
                 <Button className="bg-black text-white hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-200 shadow-lg border-none backdrop-blur-sm px-8 transition-colors">View Collection</Button>
            </Link>
           </div>
        </div>
      </section>

      {/* Second Slider */}
      <section className="py-24">
        <div className="container mx-auto px-6 mb-10">
          <Text variant="h2">Jewelry.</Text>
        </div>
        <ProductSlider products={jewelry} />
      </section>

      {/* Two Cards Grid */}
      <section className="py-20 pb-32">
        <div className="container mx-auto px-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
             {products.slice(0, 2).map(p => (
               <div key={p.id} className="h-[600px]">
                 <ProductCard product={p} />
               </div>
             ))}
           </div>
        </div>
      </section>
    </div>
  );
};