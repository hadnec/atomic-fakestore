import React, { useEffect, Suspense, lazy } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Header } from '../components/organisms/Header';
import { Footer } from '../components/organisms/Footer';
import { ErrorBoundary } from '../components/atoms/ErrorBoundary';

// Lazy Load Pages
const Home = lazy(() => import('../pages/Home').then(module => ({ default: module.Home })));
const PLP = lazy(() => import('../pages/PLP').then(module => ({ default: module.PLP })));
const PDP = lazy(() => import('../pages/PDP').then(module => ({ default: module.PDP })));
const Wishlist = lazy(() => import('../pages/Wishlist').then(module => ({ default: module.Wishlist })));
const SearchResults = lazy(() => import('../pages/SearchResults').then(module => ({ default: module.SearchResults })));
const Checkout = lazy(() => import('../pages/Checkout').then(module => ({ default: module.Checkout })));
const Success = lazy(() => import('../pages/Success').then(module => ({ default: module.Success })));
const Profile = lazy(() => import('../pages/Profile').then(module => ({ default: module.Profile })));
const OrderDetails = lazy(() => import('../pages/OrderDetails').then(module => ({ default: module.OrderDetails })));
const Achievements = lazy(() => import('../pages/Achievements').then(module => ({ default: module.Achievements })));
const NotFound = lazy(() => import('../pages/NotFound').then(module => ({ default: module.NotFound })));

const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center dark:text-white">
    <div className="animate-pulse">Loading...</div>
  </div>
);

export const AppRouter: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <ErrorBoundary>
      <Header />
      <main className="min-h-screen">
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<PLP />} />
            <Route path="/category/:category" element={<PLP />} />
            <Route path="/product/:id" element={<PDP />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/success" element={<Success />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/order/:id" element={<OrderDetails />} />
            <Route path="/achievements" element={<Achievements />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </ErrorBoundary>
  );
};
