import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useGetProductByIdQuery, useGetAllProductsQuery } from '../../store/api';
import { useAppDispatch, useAppSelector, useSeo } from '../../hooks/useCustomHooks';
import { toggleWishlist } from '../../store/wishlistSlice';
import { showToast } from '../../store/uiSlice';
import { Text } from '../../components/atoms/Text';
import { Button } from '../../components/atoms/Button';
import { AtomImage } from '../../components/atoms/Image';
import { Breadcrumbs } from '../../components/molecules/Breadcrumbs';
import { ProductActions } from '../../components/molecules/ProductActions';
import { ProductSlider } from '../../components/organisms/ProductSlider';
import { Heart, ZoomIn, X, ChevronDown, ChevronUp } from 'lucide-react';

export const PDP: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data: product, isLoading } = useGetProductByIdQuery(id || '');
  // Fetch all products to filter for recommendations (since API is small)
  const { data: allProducts } = useGetAllProductsQuery();
  
  const dispatch = useAppDispatch();
  const wishlist = useAppSelector(state => state.wishlist.items);
  
  // Dynamic SEO Data
  const seoTitle = product ? `${product.title} | Atomic Store` : 'Product Details | Atomic Store';
  const seoDesc = product 
    ? `Buy ${product.title} for $${product.price}. ${product.description.substring(0, 120)}...`
    : 'View product details and pricing on Atomic Store.';
  const seoImage = product ? product.image : undefined;

  useSeo({
    title: seoTitle,
    description: seoDesc,
    image: seoImage,
    type: 'product'
  });
  
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [isZoomedDeep, setIsZoomedDeep] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  
  const isInWishlist = product && wishlist.some(i => i.id === product.id);

  // Filter related products
  const relatedProducts = allProducts && product 
    ? allProducts.filter(p => p.category === product.category && p.id !== product.id)
    : [];

  if (isLoading || !product) return <div className="min-h-screen pt-40 text-center dark:text-white">Loading...</div>;

  const handleZoomMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomedDeep) return;
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPos({ x, y });
  };

  const toggleAccordion = (key: string) => {
    setOpenAccordion(openAccordion === key ? null : key);
  };

  const handleToggleWishlist = () => {
    if (product) {
      dispatch(toggleWishlist(product));
      if (isInWishlist) {
        dispatch(showToast({ message: 'Removed from wishlist', type: 'info' }));
      } else {
        dispatch(showToast({ message: 'Added to wishlist', type: 'success' }));
      }
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-4 animate-fade-in">
      <div className="container mx-auto max-w-7xl">
        
        <Breadcrumbs items={[
          { label: product.category, path: `/category/${product.category}` },
          { label: product.title }
        ]} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start mb-24">
          
          {/* Left: Image with click-to-zoom */}
          <div 
            className="aspect-square p-12 bg-white dark:bg-gray-900/50 rounded-[3rem] shadow-2xl flex items-center justify-center cursor-zoom-in relative group border border-white/50 dark:border-white/10 backdrop-blur-xl"
            onClick={() => setIsZoomOpen(true)}
          >
            <div className="w-full h-full transition-transform duration-500 group-hover:scale-105 dark:mix-blend-normal">
                <AtomImage src={product.image} fit="contain" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center bg-black/5 dark:bg-white/5 rounded-[3rem] opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[2px]">
              <div className="bg-white/90 dark:bg-black/90 p-4 rounded-full shadow-lg">
                 <ZoomIn size={32} className="text-slate-900 dark:text-white" />
              </div>
            </div>
          </div>

          {/* Right: Info */}
          <div className="flex flex-col gap-8 p-8 rounded-[3rem] bg-white/40 dark:bg-white/5 backdrop-blur-3xl border border-white/50 dark:border-white/10 shadow-sm">
            <div>
                <Text variant="caption" className="text-accent dark:text-blue-400 mb-2 font-semibold tracking-wide uppercase">{product.category}</Text>
                <Text variant="h1" className="font-bold mb-2 leading-tight">{product.title}</Text>
                <div className="flex items-center gap-4 mt-4">
                    <Text variant="h2" className="text-4xl font-semibold">${product.price}</Text>
                    <div className="flex items-center gap-1 text-sm font-bold bg-white/80 dark:bg-white/10 px-3 py-1 rounded-full shadow-sm text-slate-900 dark:text-white">
                        <span className="text-yellow-500">★</span> {product.rating.rate}
                        <span className="text-gray-400 font-normal ml-1">({product.rating.count} reviews)</span>
                    </div>
                </div>
            </div>

            <Text variant="body" className="text-slate-600 dark:text-gray-300 leading-loose text-lg font-light">
              {product.description}
            </Text>

            <div className="flex gap-4 mt-4">
              {/* Animated Product Actions (Add to Cart / Quantity) */}
              <ProductActions product={product} className="flex-1" />

              <Button 
                variant="outline" 
                className={`w-16 h-16 rounded-full bg-white dark:bg-white/5 ${isInWishlist ? 'text-red-500 border-red-200 bg-red-50 dark:bg-red-900/20' : 'border-gray-200 dark:border-white/10 dark:text-white'}`}
                onClick={handleToggleWishlist}
              >
                <Heart fill={isInWishlist ? "currentColor" : "none"} />
              </Button>
            </div>

            {/* Accordions */}
            <div className="mt-8 space-y-4">
              {['Shipping', 'Returns', 'Size Guide'].map((item) => (
                <div key={item} className="border-b border-gray-200 dark:border-white/10 pb-4">
                  <button 
                    className="w-full flex items-center justify-between font-semibold text-left text-slate-800 dark:text-white hover:text-slate-600 dark:hover:text-gray-300 transition-colors"
                    onClick={() => toggleAccordion(item)}
                  >
                    {item}
                    {openAccordion === item ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </button>
                  {openAccordion === item && (
                     <div className="pt-4 text-slate-500 dark:text-gray-400 leading-relaxed animate-slide-down">
                       Standard shipping takes 3-5 business days. Expedited options available at checkout.
                     </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="py-12 border-t border-gray-200 dark:border-white/10">
            <div className="mb-8">
              <Text variant="h2">You might also like</Text>
            </div>
            <ProductSlider products={relatedProducts} />
          </div>
        )}

      </div>

      {/* Zoom Modal */}
      {isZoomOpen && (
        <div className="fixed inset-0 z-[100] bg-white/95 dark:bg-black/95 backdrop-blur-3xl flex items-center justify-center animate-fade-in">
          <button 
            className="absolute top-8 right-8 p-4 bg-gray-100 dark:bg-white/10 rounded-full z-50 hover:bg-gray-200 dark:hover:bg-white/20 transition-colors"
            onClick={() => { setIsZoomOpen(false); setIsZoomedDeep(false); }}
          >
            <X size={24} className="text-slate-900 dark:text-white" />
          </button>

          <div 
            className={`w-full h-full overflow-hidden cursor-${isZoomedDeep ? 'zoom-out' : 'zoom-in'} relative`}
            onClick={() => setIsZoomedDeep(!isZoomedDeep)}
            onMouseMove={handleZoomMouseMove}
          >
            {isZoomedDeep ? (
              <div 
                className="w-full h-full bg-no-repeat bg-white dark:bg-black"
                style={{
                  backgroundImage: `url(${product.image})`,
                  backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
                  backgroundSize: '175%',
                }}
              />
            ) : (
              <div className="w-full h-full p-20 flex items-center justify-center">
                <img src={product.image} className="max-h-full max-w-full object-contain dark:mix-blend-normal" alt="Zoom" />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};