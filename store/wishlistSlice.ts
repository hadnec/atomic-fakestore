import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product } from '../types';
import { STORAGE_KEYS } from '../constants';

const loadWishlist = (): Product[] => {
  try {
    const serialized = localStorage.getItem(STORAGE_KEYS.WISHLIST);
    return serialized ? JSON.parse(serialized) : [];
  } catch (e) {
    return [];
  }
};

const initialState: { items: Product[]; isOpen: boolean } = {
  items: loadWishlist(),
  isOpen: false,
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlist: (state, action: PayloadAction<Product>) => {
      const exists = state.items.find((i) => i.id === action.payload.id);
      if (exists) {
        state.items = state.items.filter((i) => i.id !== action.payload.id);
      } else {
        state.items.push(action.payload);
      }
    },
    toggleWishlistSidebar: (state, action: PayloadAction<boolean>) => {
      state.isOpen = action.payload;
    },
    syncWishlist: (state, action: PayloadAction<Product[]>) => {
      state.items = action.payload;
    }
  },
});

export const { toggleWishlist, toggleWishlistSidebar, syncWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
