import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UserProfile, Order, LOYALTY_TIERS, Achievement } from '../types';
import { STORAGE_KEYS } from '../constants';

// Initial Achievements Configuration
export const ACHIEVEMENTS_LIST: Achievement[] = [
  { id: 'FIRST_LOGIN', title: 'Welcome Aboard', description: 'Create your profile.', icon: 'UserCheck', xpReward: 50, progressTarget: 1, progressUnit: 'step' },
  { id: 'FIRST_WISHLIST', title: 'Dreamer', description: 'Add an item to your wishlist.', icon: 'Heart', xpReward: 100, progressTarget: 1, progressUnit: 'item' },
  { id: 'FIRST_ORDER', title: 'First Buy', description: 'Complete your first order.', icon: 'ShoppingBag', xpReward: 200, progressTarget: 1, progressUnit: 'order' },
  { id: 'BIG_SPENDER', title: 'High Roller', description: 'Spend over $500 in a single order.', icon: 'DollarSign', xpReward: 500, progressTarget: 500, progressUnit: '$' },
  { id: 'SEARCH_EXPLORER', title: 'Explorer', description: 'Perform 5 different searches.', icon: 'Search', xpReward: 50, progressTarget: 5, progressUnit: 'searches' },
  { id: 'CART_HOARDER', title: 'Cart Hoarder', description: 'Have 5 or more distinct items in your cart at once.', icon: 'ShoppingCart', xpReward: 150, progressTarget: 5, progressUnit: 'items' },
  { id: 'LOYALIST', title: 'Rising Star', description: 'Reach Level 2 loyalty status.', icon: 'Award', xpReward: 1000, progressTarget: 2, progressUnit: 'lvl' },
  { id: 'NIGHT_OWL', title: 'Night Owl', description: 'Switch to Dark Mode.', icon: 'Moon', xpReward: 25, progressTarget: 1, progressUnit: 'step' },
  { id: 'WINDOW_SHOPPER', title: 'Window Shopper', description: 'View 10 different products.', icon: 'Eye', xpReward: 100, progressTarget: 10, progressUnit: 'views' },
  { id: 'REPEAT_CUSTOMER', title: 'Regular', description: 'Place 3 orders.', icon: 'PackageCheck', xpReward: 300, progressTarget: 3, progressUnit: 'orders' },
];

const loadUser = (): UserProfile | null => {
  try {
    const s = localStorage.getItem(STORAGE_KEYS.USER);
    return s ? JSON.parse(s) : null;
  } catch { return null; }
};

interface UserState {
  profile: UserProfile | null;
  newlyUnlocked: Achievement[]; // Queue for showing notifications
}

const initialState: UserState = {
  profile: loadUser(),
  newlyUnlocked: [],
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    createProfile: (state, action: PayloadAction<{ name: string; email: string }>) => {
      state.profile = {
        name: action.payload.name,
        email: action.payload.email,
        joinDate: Date.now(),
        xp: 0,
        level: 1,
        orders: [],
        achievements: [],
      };
    },
    deleteProfile: (state) => {
      state.profile = null;
      localStorage.removeItem(STORAGE_KEYS.USER);
    },
    addXp: (state, action: PayloadAction<number>) => {
      if (!state.profile) return;
      state.profile.xp += action.payload;
      
      // Calculate Level Up
      const nextTier = LOYALTY_TIERS.slice().reverse().find(t => state.profile!.xp >= t.minXp);
      if (nextTier && nextTier.level > state.profile.level) {
        state.profile.level = nextTier.level;
      }
    },
    unlockAchievement: (state, action: PayloadAction<string>) => {
      if (!state.profile) return;
      if (state.profile.achievements.includes(action.payload)) return;

      const achievement = ACHIEVEMENTS_LIST.find(a => a.id === action.payload);
      if (achievement) {
        state.profile.achievements.push(action.payload);
        state.newlyUnlocked.push(achievement);
        // Also award XP for the achievement itself
        state.profile.xp += achievement.xpReward;
        
        // Recalculate level after achievement XP
        const nextTier = LOYALTY_TIERS.slice().reverse().find(t => state.profile!.xp >= t.minXp);
        if (nextTier && nextTier.level > state.profile.level) {
          state.profile.level = nextTier.level;
        }
      }
    },
    clearUnlockedQueue: (state) => {
      state.newlyUnlocked = [];
    },
    addOrder: (state, action: PayloadAction<Order>) => {
      if (!state.profile) return;
      state.profile.orders.unshift(action.payload);
    },
    updateOrderAddress: (state, action: PayloadAction<{ orderId: string; address: string }>) => {
      if (!state.profile) return;
      const order = state.profile.orders.find(o => o.id === action.payload.orderId);
      if (order && order.status === 'Processing') {
        order.shippingAddress = action.payload.address;
      }
    },
    cancelOrder: (state, action: PayloadAction<string>) => {
       if (!state.profile) return;
       const order = state.profile.orders.find(o => o.id === action.payload);
       if (order && order.status === 'Processing') {
          order.status = 'Cancelled';
          
          // Deduct XP
          state.profile.xp = Math.max(0, state.profile.xp - order.xpEarned);

          // Re-evaluate Level (Demotion logic)
          // Find the highest tier where xp >= minXp
          const correctTier = LOYALTY_TIERS.slice().reverse().find(t => state.profile!.xp >= t.minXp);
          if (correctTier) {
            state.profile.level = correctTier.level;
          } else {
             state.profile.level = 1;
          }
       }
    },
    syncUser: (state, action: PayloadAction<UserProfile | null>) => {
      state.profile = action.payload;
    }
  },
});

export const { createProfile, deleteProfile, addXp, unlockAchievement, clearUnlockedQueue, addOrder, updateOrderAddress, cancelOrder, syncUser } = userSlice.actions;
export default userSlice.reducer;
