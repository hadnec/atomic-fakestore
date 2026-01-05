import React, { useEffect } from 'react';
import { HashRouter } from 'react-router-dom';
import { AppRouter } from './router/AppRouter';
import { CartSidebar } from './components/organisms/CartSidebar';
import { WishlistSidebar } from './components/organisms/WishlistSidebar';
import { QuickView } from './components/organisms/QuickView';
import { Toast } from './components/molecules/Toast';
import { AchievementNotification } from './components/molecules/AchievementNotification';
import { useAppSelector, useAppDispatch } from './hooks/useCustomHooks';
import { syncCart } from './store/cartSlice';
import { syncWishlist } from './store/wishlistSlice';
import { setTheme, syncTheme } from './store/themeSlice';
import { STORAGE_KEYS } from './constants';

const App: React.FC = () => {
  const isDark = useAppSelector((state) => state.theme.isDark);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Cross-tab Synchronization
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (!e.newValue) return;

      try {
        if (e.key === STORAGE_KEYS.CART) {
          dispatch(syncCart(JSON.parse(e.newValue)));
        } else if (e.key === STORAGE_KEYS.WISHLIST) {
          dispatch(syncWishlist(JSON.parse(e.newValue)));
        } else if (e.key === STORAGE_KEYS.THEME) {
           dispatch(syncTheme(e.newValue === 'dark'));
        }
      } catch (err) {
        console.error("Sync error", err);
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [dispatch]);

  return (
    <HashRouter>
      <AppRouter />
      <CartSidebar />
      <WishlistSidebar />
      <QuickView />
      <Toast />
      <AchievementNotification />
    </HashRouter>
  );
};

export default App;
