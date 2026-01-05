import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { STORAGE_KEYS } from '../constants';

interface ThemeState {
  isDark: boolean;
  region: string;
}

const getInitialTheme = (): boolean => {
  if (typeof window === 'undefined') return true; // Default to dark on server/fallback

  try {
    // 1. Check LocalStorage (User Preference)
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    if (savedTheme) {
      return savedTheme === 'dark';
    }

    // 2. Check System Preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return true;
    }
  } catch (e) {
    // Ignore errors
  }

  return false; // Default to Light if no preference found
};

const initialState: ThemeState = {
  isDark: getInitialTheme(),
  region: 'US',
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.isDark = !state.isDark;
    },
    setTheme: (state, action: PayloadAction<boolean>) => {
      state.isDark = action.payload;
    },
    syncTheme: (state, action: PayloadAction<boolean>) => {
      state.isDark = action.payload;
    },
    setRegion: (state, action: PayloadAction<string>) => {
      state.region = action.payload;
    },
  },
});

export const { toggleTheme, setRegion, setTheme, syncTheme } = themeSlice.actions;
export default themeSlice.reducer;