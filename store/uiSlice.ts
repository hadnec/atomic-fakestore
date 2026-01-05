import { createSlice, PayloadAction, nanoid } from '@reduxjs/toolkit';
import { Product, Achievement } from '../types';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
  duration?: number;
}

interface UiState {
  toasts: ToastItem[];
  achievementNotification: Achievement | null; // Single active achievement popup
  quickViewProduct: Product | null;
}

const initialState: UiState = {
  toasts: [],
  achievementNotification: null,
  quickViewProduct: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showToast: {
      reducer: (state, action: PayloadAction<ToastItem>) => {
        state.toasts.push(action.payload);
      },
      prepare: ({ message, type = 'success', duration = 3000 }: { message: string; type?: 'success' | 'error' | 'info'; duration?: number }) => {
        return { payload: { id: nanoid(), message, type, duration } };
      },
    },
    hideToast: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    showAchievementNotification: (state, action: PayloadAction<Achievement>) => {
      state.achievementNotification = action.payload;
    },
    hideAchievementNotification: (state) => {
      state.achievementNotification = null;
    },
    setQuickViewProduct: (state, action: PayloadAction<Product | null>) => {
      state.quickViewProduct = action.payload;
    },
  },
});

export const { showToast, hideToast, showAchievementNotification, hideAchievementNotification, setQuickViewProduct } = uiSlice.actions;
export default uiSlice.reducer;
