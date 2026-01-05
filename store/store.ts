import { configureStore } from '@reduxjs/toolkit';
import { productsApi } from './api';
import wishlistReducer from './wishlistSlice';
import searchReducer from './searchSlice';
import cartReducer from './cartSlice';
import uiReducer from './uiSlice';
import themeReducer from './themeSlice';
import userReducer from './userSlice';
import { listenerMiddleware } from './middleware';

export const store = configureStore({
  reducer: {
    [productsApi.reducerPath]: productsApi.reducer,
    wishlist: wishlistReducer,
    search: searchReducer,
    cart: cartReducer,
    ui: uiReducer,
    theme: themeReducer,
    user: userReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(productsApi.middleware)
      .concat(listenerMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
