import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import type { RootState, AppDispatch } from '../store/store';

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

interface SeoProps {
  title: string;
  description?: string;
  image?: string;
  type?: 'website' | 'product';
}

export const useSeo = ({ title, description, image, type = 'website' }: SeoProps) => {
  useEffect(() => {
    // 1. Set Document Title
    document.title = title;

    // 2. Helper to manage meta tags
    const setMetaTag = (selectorType: 'name' | 'property', selectorValue: string, content: string) => {
      if (!content) return;
      
      let element = document.querySelector(`meta[${selectorType}="${selectorValue}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(selectorType, selectorValue);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    const defaultDesc = 'Atomic Store - The best fake products on the internet. Shop electronics, jewelery, and fashion.';

    // 3. Set Standard Meta Tags
    setMetaTag('name', 'description', description || defaultDesc);

    // 4. Set Open Graph Tags (Facebook, LinkedIn, WhatsApp, etc.)
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description || defaultDesc);
    setMetaTag('property', 'og:type', type);
    setMetaTag('property', 'og:site_name', 'Atomic Store');
    
    if (image) {
      setMetaTag('property', 'og:image', image);
    }

    // 5. Set Twitter Card Tags
    setMetaTag('name', 'twitter:card', image ? 'summary_large_image' : 'summary');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description || defaultDesc);
    if (image) {
      setMetaTag('name', 'twitter:image', image);
    }

  }, [title, description, image, type]);
};
