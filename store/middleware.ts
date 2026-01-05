import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { addToCart, removeFromCart, updateQuantity, clearCart } from './cartSlice';
import { toggleWishlist } from './wishlistSlice';
import { addSearchTerm, addProductVisit } from './searchSlice';
import { toggleTheme } from './themeSlice';
import { 
  addXp, 
  unlockAchievement, 
  createProfile, 
  deleteProfile, 
  addOrder, 
  cancelOrder,
  clearUnlockedQueue,
  syncUser
} from './userSlice';
import { showToast, showAchievementNotification } from './uiSlice';
import { RootState } from './store';
import { STORAGE_KEYS } from '../constants';

export const listenerMiddleware = createListenerMiddleware();

// --- Persistence Middleware ---

listenerMiddleware.startListening({
  matcher: isAnyOf(addToCart, removeFromCart, updateQuantity, clearCart),
  effect: (action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(state.cart.items));

    // Gamification: Cart Hoarder (5 unique items)
    if (state.user.profile && state.cart.items.length >= 5) {
       if (!state.user.profile.achievements.includes('CART_HOARDER')) {
         listenerApi.dispatch(unlockAchievement('CART_HOARDER'));
       }
    }
  },
});

listenerMiddleware.startListening({
  matcher: isAnyOf(toggleWishlist),
  effect: (action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(state.wishlist.items));

    // Gamification: First Wishlist Item
    if (state.user.profile && state.wishlist.items.length > 0) {
      if (!state.user.profile.achievements.includes('FIRST_WISHLIST')) {
        listenerApi.dispatch(unlockAchievement('FIRST_WISHLIST'));
      }
    }
  },
});

listenerMiddleware.startListening({
  matcher: isAnyOf(addSearchTerm),
  effect: (_, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(state.search.history));
    
    // Gamification: Search Explorer (5 searches)
    if (state.user.profile && state.search.history.length >= 5) {
       if (!state.user.profile.achievements.includes('SEARCH_EXPLORER')) {
        listenerApi.dispatch(unlockAchievement('SEARCH_EXPLORER'));
      }
    }
  },
});

listenerMiddleware.startListening({
  matcher: isAnyOf(addProductVisit),
  effect: (_, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    localStorage.setItem(STORAGE_KEYS.PRODUCT_HISTORY, JSON.stringify(state.search.visitedProducts));
    
    // Gamification: Window Shopper (10 views)
    if (state.user.profile && state.search.visitedProducts.length >= 10) {
        if (!state.user.profile.achievements.includes('WINDOW_SHOPPER')) {
          listenerApi.dispatch(unlockAchievement('WINDOW_SHOPPER'));
        }
    }
  },
});

listenerMiddleware.startListening({
  matcher: isAnyOf(toggleTheme),
  effect: (_, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    localStorage.setItem(STORAGE_KEYS.THEME, state.theme.isDark ? 'dark' : 'light');

    // Gamification: Night Owl
    if (state.user.profile && state.theme.isDark) {
        if (!state.user.profile.achievements.includes('NIGHT_OWL')) {
            listenerApi.dispatch(unlockAchievement('NIGHT_OWL'));
        }
    }
  },
});

// --- User & Gamification Persistence ---

listenerMiddleware.startListening({
  matcher: isAnyOf(createProfile, deleteProfile, addXp, unlockAchievement, addOrder, cancelOrder, syncUser),
  effect: (_, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    if (state.user.profile) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(state.user.profile));
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  },
});

// --- Gamification Logic Engine ---

// 1. Creation Reward
listenerMiddleware.startListening({
  actionCreator: createProfile,
  effect: (_, listenerApi) => {
    listenerApi.dispatch(unlockAchievement('FIRST_LOGIN'));
    listenerApi.dispatch(showToast({ message: "Profile created! Welcome to the club.", type: 'success' }));
  }
});

// 2. Order Rewards
listenerMiddleware.startListening({
  actionCreator: addOrder,
  effect: (action, listenerApi) => {
    const order = action.payload;
    const state = listenerApi.getState() as RootState;
    
    // Award XP (from the Order object)
    if (order.xpEarned > 0) {
      listenerApi.dispatch(addXp(order.xpEarned));
    }

    if (state.user.profile) {
      // Achievement: First Order
      if (!state.user.profile.achievements.includes('FIRST_ORDER')) {
        listenerApi.dispatch(unlockAchievement('FIRST_ORDER'));
      }

      // Achievement: Big Spender (> $500)
      if (order.total > 500 && !state.user.profile.achievements.includes('BIG_SPENDER')) {
        listenerApi.dispatch(unlockAchievement('BIG_SPENDER'));
      }

      // Achievement: Repeat Customer (3 Orders)
      if (state.user.profile.orders.length >= 3 && !state.user.profile.achievements.includes('REPEAT_CUSTOMER')) {
         listenerApi.dispatch(unlockAchievement('REPEAT_CUSTOMER'));
      }
    }
  }
});

// 3. Level Up Check
listenerMiddleware.startListening({
    actionCreator: addXp,
    effect: (_, listenerApi) => {
        const state = listenerApi.getState() as RootState;
        if (state.user.profile && state.user.profile.level >= 2) {
             if (!state.user.profile.achievements.includes('LOYALIST')) {
                 listenerApi.dispatch(unlockAchievement('LOYALIST'));
             }
        }
    }
});

// 4. Achievement Xbox Notification System
listenerMiddleware.startListening({
  actionCreator: unlockAchievement,
  effect: async (action, listenerApi) => {
    // We wait a tick to ensure the reducer has added it to newlyUnlocked
    await listenerApi.delay(100);
    const state = listenerApi.getState() as RootState;
    const unlocked = state.user.newlyUnlocked.find(a => a.id === action.payload);
    
    if (unlocked) {
      // Use new Achievement Notification Action
      listenerApi.dispatch(showAchievementNotification(unlocked));
      listenerApi.dispatch(clearUnlockedQueue());
    }
  }
});
