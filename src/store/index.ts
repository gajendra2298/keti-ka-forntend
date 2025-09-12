import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';

// Import slices
import authReducer from './slices/auth.slice';
import usersReducer from './slices/users.slice';
import productsReducer from './slices/products.slice';
import ordersReducer from './slices/orders.slice';
import cartReducer from './slices/cart.slice';
import addressesReducer from './slices/addresses.slice';
import chatReducer from './slices/chat.slice';
import notificationsReducer from './slices/notifications.slice';
import rentalRequestsReducer from './slices/rental-requests.slice';

// Configure store
export const store = configureStore({
  reducer: {
    auth: authReducer,
    users: usersReducer,
    products: productsReducer,
    orders: ordersReducer,
    cart: cartReducer,
    addresses: addressesReducer,
    chat: chatReducer,
    notifications: notificationsReducer,
    rentalRequests: rentalRequestsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
  devTools: __DEV__,
});

// Export types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Typed hooks
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Export store
export default store;
