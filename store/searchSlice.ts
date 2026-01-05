import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { SearchHistoryItem, ProductVisit } from '../types';
import { STORAGE_KEYS } from '../constants';

const loadSearchHistory = (): SearchHistoryItem[] => {
  try {
    const s = localStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY);
    return s ? JSON.parse(s) : [];
  } catch { return []; }
};

const loadProductHistory = (): ProductVisit[] => {
  try {
    const s = localStorage.getItem(STORAGE_KEYS.PRODUCT_HISTORY);
    return s ? JSON.parse(s) : [];
  } catch { return []; }
};

interface SearchState {
  history: SearchHistoryItem[];
  visitedProducts: ProductVisit[];
}

const initialState: SearchState = {
  history: loadSearchHistory(),
  visitedProducts: loadProductHistory(),
};

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    addSearchTerm: (state, action: PayloadAction<string>) => {
      const term = action.payload.trim();
      if (!term) return;
      // Remove duplicate if exists
      state.history = state.history.filter(i => i.term.toLowerCase() !== term.toLowerCase());
      // Add to front
      state.history.unshift({ term, timestamp: Date.now() });
      // Keep only 3
      if (state.history.length > 3) state.history.pop();
    },
    addProductVisit: (state, action: PayloadAction<ProductVisit>) => {
      state.visitedProducts = state.visitedProducts.filter(p => p.id !== action.payload.id);
      state.visitedProducts.unshift(action.payload);
      if (state.visitedProducts.length > 3) state.visitedProducts.pop();
    }
  },
});

export const { addSearchTerm, addProductVisit } = searchSlice.actions;
export default searchSlice.reducer;
