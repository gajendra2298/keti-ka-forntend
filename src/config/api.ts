/**
 * API Configuration
 * Centralized configuration for API endpoints and settings
 */

export const API_CONFIG = {
  // Base URL for the API
  BASE_URL: __DEV__ 
    ? 'http://72.60.99.223:5000/api' // Development
    : 'https://api.khetiwala.com/api', // Production
  
  // API Endpoints
  ENDPOINTS: {
    // Authentication
    AUTH: {
      LOGIN: '/auth/login',
      SIGNUP: '/auth/signup',
      REFRESH: '/auth/refresh',
      PROFILE: '/auth/profile',
      LOGOUT: '/auth/logout',
    },
    
    // Users
    USERS: {
      BASE: '/users',
      PROFILE: '/users/profile',
      BY_ID: (id: string) => `/users/${id}`,
    },
    
    // Products
    PRODUCTS: {
      BASE: '/products',
      MY_PRODUCTS: '/products/my-products',
      BY_ID: (id: string) => `/products/${id}`,
      SEARCH: '/products/search',
      CATEGORIES: '/products/categories',
    },
    
    // Cart
    CART: {
      BASE: '/cart',
      ADD_ITEM: '/cart/add-item',
      UPDATE_ITEM: (id: string) => `/cart/update-item/${id}`,
      REMOVE_ITEM: (id: string) => `/cart/remove-item/${id}`,
      CLEAR: '/cart/clear',
    },
    
    // Orders
    ORDERS: {
      BASE: '/orders',
      MY_ORDERS: '/orders/my-orders',
      BY_ID: (id: string) => `/orders/${id}`,
      STATUS: (id: string) => `/orders/${id}/status`,
    },
    
    // Addresses
    ADDRESSES: {
      BASE: '/addresses',
      ACTIVE: '/addresses/active',
      BY_ID: (id: string) => `/addresses/${id}`,
      SET_ACTIVE: (id: string) => `/addresses/${id}/set-active`,
    },
    
    // Chat
    CHAT: {
      MESSAGES: '/chat/messages',
      CONVERSATIONS: '/chat/conversations',
      SEND_MESSAGE: '/chat/messages',
    },
    
    // Notifications
    NOTIFICATIONS: {
      BASE: '/notifications',
      UNREAD: '/notifications/unread',
      UNREAD_COUNT: '/notifications/unread-count',
      MARK_READ: (id: string) => `/notifications/${id}/read`,
      MARK_ALL_READ: '/notifications/mark-all-read',
      DELETE: (id: string) => `/notifications/${id}`,
      DELETE_ALL: '/notifications/all',
    },
    
    // Rental Requests
    RENTAL_REQUESTS: {
      BASE: '/rental-requests',
      MY_REQUESTS: '/rental-requests/my-requests',
      MY_PRODUCTS: '/rental-requests/my-products',
      STATS: '/rental-requests/stats',
      BY_ID: (id: string) => `/rental-requests/${id}`,
    },
  },
  
  // Request Configuration
  REQUEST: {
    TIMEOUT: 10000, // 10 seconds
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000, // 1 second
  },
  
  // WebSocket Configuration
  WEBSOCKET: {
    URL: __DEV__ 
      ? 'ws://192.168.1.9:5000' 
      : 'wss://api.khetiwala.com',
    RECONNECT_INTERVAL: 5000, // 5 seconds
    MAX_RECONNECT_ATTEMPTS: 5,
  },
  
  // File Upload Configuration
  UPLOAD: {
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
    COMPRESSION_QUALITY: 0.8,
  },
} as const;

// Environment-specific configurations
export const ENV_CONFIG = {
  IS_DEV: __DEV__,
  IS_PROD: !__DEV__,
  API_BASE_URL: API_CONFIG.BASE_URL,
  WS_URL: API_CONFIG.WEBSOCKET.URL,
} as const;

// Export types for better TypeScript support
export type ApiEndpoint = typeof API_CONFIG.ENDPOINTS;
export type ApiConfig = typeof API_CONFIG;
