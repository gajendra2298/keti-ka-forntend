/**
 * Main Configuration Export
 * Centralized configuration exports for the application
 */

export { API_CONFIG, ENV_CONFIG } from './api';
export type { ApiEndpoint, ApiConfig } from './api';

// App Configuration
export const APP_CONFIG = {
  NAME: 'Khetiwala',
  VERSION: '1.0.0',
  DESCRIPTION: 'Agricultural marketplace for farmers and buyers',
  
  // App Settings
  SETTINGS: {
    DEFAULT_LANGUAGE: 'en',
    SUPPORTED_LANGUAGES: ['en', 'hi'],
    THEME: {
      PRIMARY_COLOR: '#4CAF50',
      SECONDARY_COLOR: '#8BC34A',
      ACCENT_COLOR: '#FF9800',
    },
  },
  
  // Feature Flags
  FEATURES: {
    CHAT_ENABLED: true,
    NOTIFICATIONS_ENABLED: true,
    RENTAL_REQUESTS_ENABLED: true,
    IMAGE_UPLOAD_ENABLED: true,
    LOCATION_SERVICES_ENABLED: true,
    OFFLINE_MODE_ENABLED: false,
  },
  
  // Pagination
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 20,
    MAX_PAGE_SIZE: 100,
  },
  
  // Cache Settings
  CACHE: {
    PRODUCTS_TTL: 5 * 60 * 1000, // 5 minutes
    USER_PROFILE_TTL: 10 * 60 * 1000, // 10 minutes
    CART_TTL: 30 * 60 * 1000, // 30 minutes
  },
} as const;

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: '@khetiwala:auth_token',
  REFRESH_TOKEN: '@khetiwala:refresh_token',
  USER_DATA: '@khetiwala:user_data',
  LANGUAGE: '@khetiwala:language',
  THEME: '@khetiwala:theme',
  CART_DATA: '@khetiwala:cart_data',
  RECENT_SEARCHES: '@khetiwala:recent_searches',
  NOTIFICATION_SETTINGS: '@khetiwala:notification_settings',
} as const;

// Navigation Routes
export const ROUTES = {
  // Auth Routes
  AUTH: {
    LOGIN: 'Login',
    SIGNUP: 'Signup',
  },
  
  // Main App Routes
  APP: {
    HOME: 'Home',
    SEARCH: 'Search',
    ADD: 'Add',
    CHAT: 'Chat',
    PROFILE: 'Profile',
  },
  
  // Stack Routes
  HOME_STACK: {
    HOME: 'HomeScreen',
    PRODUCT_DETAILS: 'ProductDetails',
    CART: 'Cart',
    CHECKOUT: 'Checkout',
    ORDER_SUCCESS: 'OrderSuccess',
    MY_ORDERS: 'MyOrders',
    ORDER_DETAILS: 'OrderDetails',
    ADD_ADDRESS: 'AddAddress',
    MY_ADDRESSES: 'MyAddresses',
    ADDRESS_EDIT: 'AddressEdit',
  },
  
  SEARCH_STACK: {
    SEARCH: 'SearchScreen',
    SEARCH_RESULTS: 'SearchResults',
    FILTERS: 'Filters',
  },
  
  ADD_STACK: {
    ADD_PRODUCT: 'AddProduct',
    ADD_PRODUCT_DETAILS: 'AddProductDetails',
    PRODUCT_SAVED: 'ProductSaved',
    MY_PRODUCTS: 'MyProducts',
    PRODUCT_EDIT: 'ProductEdit',
  },
  
  CHAT_STACK: {
    CHATS: 'Chats',
    CHAT: 'Chat',
    CHAT_SETTINGS: 'ChatSettings',
    CUSTOMER_SUPPORT: 'CustomerSupport',
  },
  
  PROFILE_STACK: {
    PROFILE: 'Profile',
    EDIT_PROFILE: 'EditProfile',
    SETTINGS: 'Settings',
    FAQ: 'FAQ',
    CUSTOMER_SERVICE: 'CustomerService',
    NOTIFICATIONS: 'Notifications',
    RENTAL_REQUESTS: 'RentalRequests',
  },
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK: {
    NO_INTERNET: 'No internet connection. Please check your network settings.',
    TIMEOUT: 'Request timed out. Please try again.',
    SERVER_ERROR: 'Server error. Please try again later.',
    UNAUTHORIZED: 'You are not authorized to perform this action.',
    FORBIDDEN: 'Access denied.',
    NOT_FOUND: 'The requested resource was not found.',
  },
  
  VALIDATION: {
    REQUIRED_FIELD: 'This field is required.',
    INVALID_EMAIL: 'Please enter a valid email address.',
    INVALID_PHONE: 'Please enter a valid phone number.',
    PASSWORD_TOO_SHORT: 'Password must be at least 6 characters long.',
    PASSWORDS_DONT_MATCH: 'Passwords do not match.',
    INVALID_PRICE: 'Please enter a valid price.',
  },
  
  AUTH: {
    LOGIN_FAILED: 'Login failed. Please check your credentials.',
    SIGNUP_FAILED: 'Signup failed. Please try again.',
    TOKEN_EXPIRED: 'Your session has expired. Please login again.',
    ACCOUNT_NOT_FOUND: 'Account not found.',
  },
  
  GENERAL: {
    UNKNOWN_ERROR: 'An unknown error occurred. Please try again.',
    LOADING_FAILED: 'Failed to load data. Please try again.',
    SAVE_FAILED: 'Failed to save data. Please try again.',
    DELETE_FAILED: 'Failed to delete item. Please try again.',
  },
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  AUTH: {
    LOGIN_SUCCESS: 'Login successful!',
    SIGNUP_SUCCESS: 'Account created successfully!',
    LOGOUT_SUCCESS: 'Logged out successfully!',
  },
  
  PRODUCTS: {
    PRODUCT_ADDED: 'Product added successfully!',
    PRODUCT_UPDATED: 'Product updated successfully!',
    PRODUCT_DELETED: 'Product deleted successfully!',
  },
  
  CART: {
    ITEM_ADDED: 'Item added to cart!',
    ITEM_UPDATED: 'Cart updated!',
    ITEM_REMOVED: 'Item removed from cart!',
    CART_CLEARED: 'Cart cleared!',
  },
  
  ORDERS: {
    ORDER_PLACED: 'Order placed successfully!',
    ORDER_UPDATED: 'Order updated successfully!',
  },
  
  ADDRESSES: {
    ADDRESS_ADDED: 'Address added successfully!',
    ADDRESS_UPDATED: 'Address updated successfully!',
    ADDRESS_DELETED: 'Address deleted successfully!',
  },
  
  PROFILE: {
    PROFILE_UPDATED: 'Profile updated successfully!',
  },
} as const;

export type AppConfig = typeof APP_CONFIG;
export type StorageKeys = typeof STORAGE_KEYS;
export type Routes = typeof ROUTES;
export type ErrorMessages = typeof ERROR_MESSAGES;
export type SuccessMessages = typeof SUCCESS_MESSAGES;
