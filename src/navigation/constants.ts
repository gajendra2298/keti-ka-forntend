// Navigation constants for better organization and type safety

export const NAVIGATION_ROUTES = {
  // Root Stack Routes
  SPLASH: 'Splash' as const,
  AUTH: 'Auth' as const,
  APP: 'App' as const,

  // Auth Stack Routes
  LOGIN: 'Login' as const,
  SIGNUP: 'Signup' as const,
  FORGOT_PASSWORD: 'ForgotPassword' as const,
  RESET_PASSWORD: 'ResetPassword' as const,

  // Tab Routes
  HOME_STACK: 'HomeStack' as const,
  SEARCH_STACK: 'SearchStack' as const,
  ADD_STACK: 'AddStack' as const,
  CHAT_STACK: 'ChatStack' as const,
  PROFILE_STACK: 'ProfileStack' as const,

  // Home Stack Routes
  HOME: 'Home' as const,
  PRODUCT_DETAILS: 'ProductDetails' as const,
  CART: 'Cart' as const,
  CHECKOUT: 'Checkout' as const,
  ADD_ADDRESS: 'AddAddress' as const,
  ORDER_SUCCESS: 'OrderSuccess' as const,
  MY_ORDERS: 'MyOrders' as const,
  ORDER_DETAILS: 'OrderDetails' as const,
  MY_ADDRESSES: 'MyAddresses' as const,
  ADDRESS_EDIT: 'AddressEdit' as const,
  CATEGORY_PRODUCTS: 'CategoryProducts' as const,
  SELLER_PROFILE: 'SellerProfile' as const,

  // Search Stack Routes
  SEARCH: 'Search' as const,
  SEARCH_RESULTS: 'SearchResults' as const,
  FILTER_SCREEN: 'FilterScreen' as const,
  CATEGORY_SCREEN: 'CategoryScreen' as const,

  // Add Stack Routes
  ADD_PRODUCT: 'AddProduct' as const,
  ADD_PRODUCT_DETAILS: 'AddProductDetails' as const,
  PRODUCT_SAVED: 'ProductSaved' as const,
  MY_PRODUCTS: 'MyProducts' as const,
  PRODUCT_EDIT: 'ProductEdit' as const,
  PRODUCT_ANALYTICS: 'ProductAnalytics' as const,

  // Chat Stack Routes
  CHATS: 'Chats' as const,
  CHAT: 'Chat' as const,
  CHAT_SETTINGS: 'ChatSettings' as const,
  CUSTOMER_SUPPORT: 'CustomerSupport' as const,
  NEW_CHAT: 'NewChat' as const,

  // Profile Stack Routes
  PROFILE: 'Profile' as const,
  EDIT_PROFILE: 'EditProfile' as const,
  SETTINGS: 'Settings' as const,
  FAQ: 'FAQ' as const,
  CUSTOMER_SERVICE: 'CustomerService' as const,
  NOTIFICATIONS: 'Notifications' as const,
  RENTAL_REQUESTS: 'RentalRequests' as const,
  ABOUT: 'About' as const,
  PRIVACY_POLICY: 'PrivacyPolicy' as const,
  TERMS_OF_SERVICE: 'TermsOfService' as const,
  HELP: 'Help' as const,
  LANGUAGE_SETTINGS: 'LanguageSettings' as const,
  THEME_SETTINGS: 'ThemeSettings' as const,
} as const;

// Navigation animation configurations
export const NAVIGATION_ANIMATIONS = {
  // Slide from right (default)
  SLIDE_FROM_RIGHT: {
    cardStyleInterpolator: ({ current, layouts }: any) => {
      return {
        cardStyle: {
          transform: [
            {
              translateX: current.progress.interpolate({
                inputRange: [0, 1],
                outputRange: [layouts.screen.width, 0],
              }),
            },
          ],
        },
      };
    },
  },

  // Slide from bottom
  SLIDE_FROM_BOTTOM: {
    cardStyleInterpolator: ({ current, layouts }: any) => {
      return {
        cardStyle: {
          transform: [
            {
              translateY: current.progress.interpolate({
                inputRange: [0, 1],
                outputRange: [layouts.screen.height, 0],
              }),
            },
          ],
        },
      };
    },
  },

  // Fade in/out
  FADE: {
    cardStyleInterpolator: ({ current }: any) => {
      return {
        cardStyle: {
          opacity: current.progress,
        },
      };
    },
  },

  // Scale animation
  SCALE: {
    cardStyleInterpolator: ({ current }: any) => {
      return {
        cardStyle: {
          transform: [
            {
              scale: current.progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0.8, 1],
              }),
            },
          ],
          opacity: current.progress,
        },
      };
    },
  },
} as const;

// Tab bar configuration
export const TAB_BAR_CONFIG = {
  HEIGHT: 60,
  ICON_SIZE: 24,
  LABEL_FONT_SIZE: 12,
  ACTIVE_COLOR: '#4CAF50',
  INACTIVE_COLOR: 'gray',
  BADGE_COLOR: '#f44336',
  BADGE_MAX_VALUE: 99,
} as const;

// Screen options for different types of screens
export const SCREEN_OPTIONS = {
  // Default screen options
  DEFAULT: {
    headerShown: false,
    gestureEnabled: true,
  },

  // Modal screen options
  MODAL: {
    headerShown: false,
    gestureEnabled: true,
    presentation: 'modal' as const,
    cardStyleInterpolator: NAVIGATION_ANIMATIONS.SLIDE_FROM_BOTTOM.cardStyleInterpolator,
  },

  // Full screen modal
  FULL_SCREEN_MODAL: {
    headerShown: false,
    gestureEnabled: true,
    presentation: 'fullScreenModal' as const,
  },

  // Transparent modal
  TRANSPARENT_MODAL: {
    headerShown: false,
    gestureEnabled: true,
    presentation: 'transparentModal' as const,
    cardStyle: { backgroundColor: 'transparent' },
  },

  // No gesture (for splash, auth flows)
  NO_GESTURE: {
    headerShown: false,
    gestureEnabled: false,
  },
} as const;

// Navigation timing constants
export const NAVIGATION_TIMING = {
  SPLASH_DURATION: 2000,
  ANIMATION_DURATION: 300,
  GESTURE_RESPONSE_DISTANCE: 50,
} as const;

// Deep linking configuration
export const DEEP_LINKING_CONFIG = {
  prefixes: ['khetiwala://', 'https://khetiwala.com'],
  config: {
    screens: {
      [NAVIGATION_ROUTES.SPLASH]: 'splash',
      [NAVIGATION_ROUTES.AUTH]: {
        screens: {
          [NAVIGATION_ROUTES.LOGIN]: 'login',
          [NAVIGATION_ROUTES.SIGNUP]: 'signup',
          [NAVIGATION_ROUTES.FORGOT_PASSWORD]: 'forgot-password',
          [NAVIGATION_ROUTES.RESET_PASSWORD]: 'reset-password/:token',
        },
      },
      [NAVIGATION_ROUTES.APP]: {
        screens: {
          [NAVIGATION_ROUTES.HOME_STACK]: {
            screens: {
              [NAVIGATION_ROUTES.HOME]: 'home',
              [NAVIGATION_ROUTES.PRODUCT_DETAILS]: 'product/:productId',
              [NAVIGATION_ROUTES.CART]: 'cart',
              [NAVIGATION_ROUTES.CHECKOUT]: 'checkout',
              [NAVIGATION_ROUTES.ORDER_DETAILS]: 'order/:orderId',
              [NAVIGATION_ROUTES.MY_ORDERS]: 'orders',
              [NAVIGATION_ROUTES.MY_ADDRESSES]: 'addresses',
              [NAVIGATION_ROUTES.SELLER_PROFILE]: 'seller/:sellerId',
            },
          },
          [NAVIGATION_ROUTES.SEARCH_STACK]: {
            screens: {
              [NAVIGATION_ROUTES.SEARCH]: 'search',
              [NAVIGATION_ROUTES.SEARCH_RESULTS]: 'search/:query',
            },
          },
          [NAVIGATION_ROUTES.ADD_STACK]: {
            screens: {
              [NAVIGATION_ROUTES.ADD_PRODUCT]: 'add-product',
              [NAVIGATION_ROUTES.MY_PRODUCTS]: 'my-products',
              [NAVIGATION_ROUTES.PRODUCT_EDIT]: 'edit-product/:productId',
            },
          },
          [NAVIGATION_ROUTES.CHAT_STACK]: {
            screens: {
              [NAVIGATION_ROUTES.CHATS]: 'chats',
              [NAVIGATION_ROUTES.CHAT]: 'chat/:chatId',
            },
          },
          [NAVIGATION_ROUTES.PROFILE_STACK]: {
            screens: {
              [NAVIGATION_ROUTES.PROFILE]: 'profile',
              [NAVIGATION_ROUTES.EDIT_PROFILE]: 'edit-profile',
              [NAVIGATION_ROUTES.SETTINGS]: 'settings',
              [NAVIGATION_ROUTES.NOTIFICATIONS]: 'notifications',
            },
          },
        },
      },
    },
  },
} as const;
