# Khetiwala Frontend - Project Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Project Structure](#project-structure)
4. [Setup Guide](#setup-guide)
5. [Component Details](#component-details)
6. [File Structure](#file-structure)
7. [Navigation Architecture](#navigation-architecture)
8. [State Management](#state-management)
9. [API Integration](#api-integration)
10. [Workflow Chart](#workflow-chart)
11. [Development Guidelines](#development-guidelines)
12. [Deployment](#deployment)

## Project Overview

**Khetiwala** is a React Native mobile application built with Expo, designed for agricultural product marketplace. The app allows users to buy, sell, and rent agricultural equipment, tools, and products. It features a comprehensive e-commerce platform with real-time chat, order management, and user profiles.

### Key Features
- **User Authentication**: Login/Signup with email validation
- **Product Management**: Browse, search, and manage agricultural products with real API data
- **Shopping Cart**: Add/remove items, checkout process with real cart data
- **Order Management**: Track orders, view order history
- **Real-time Chat**: Communication between buyers and sellers with live data
- **Address Management**: Multiple delivery addresses with real address data
- **Multilingual Support**: English and Hindi language support
- **Push Notifications**: Real-time notifications
- **Profile Management**: User profile editing and settings
- **No Dummy Data**: All screens use real API data and Redux store integration

## Technology Stack

### Core Technologies
- **React Native**: 0.79.5
- **Expo**: ~53.0.22
- **TypeScript**: ~5.8.3
- **React**: 19.0.0

### Navigation
- **@react-navigation/native**: ^7.1.17
- **@react-navigation/stack**: ^7.4.8
- **@react-navigation/bottom-tabs**: ^7.4.7

### State Management
- **Redux Toolkit**: ^2.2.1
- **React Redux**: ^9.1.2

### API & Networking
- **Axios**: ^1.7.2
- **WebSocket**: Real-time communication

### Internationalization
- **i18next**: ^25.5.2
- **react-i18next**: ^15.7.3

### Storage & Utilities
- **@react-native-async-storage/async-storage**: 2.1.2
- **react-native-safe-area-context**: 5.4.0
- **react-native-screens**: ~4.11.1

## Project Structure

```
Khetiwala-frontend/
├── App.tsx                          # Main app component
├── app.json                         # Expo configuration
├── package.json                     # Dependencies and scripts
├── tsconfig.json                    # TypeScript configuration
├── i18n.ts                          # Internationalization setup
├── index.ts                         # App entry point
├── assets/                          # Static assets
│   ├── icon.png
│   ├── adaptive-icon.png
│   ├── splash-icon.png
│   └── favicon.png
└── src/
    ├── config/                      # Configuration files
    │   ├── api.ts                   # API endpoints and configuration
    │   ├── env.ts                   # Environment variables
    │   └── index.ts                 # Config exports
    ├── data/                        # Static data (removed dummy data)
    ├── hooks/                       # Custom React hooks
    │   ├── useImageUpload.ts        # Image upload hook
    │   └── useWebSocket.ts          # WebSocket connection hook
    ├── navigation/                  # Navigation configuration
    │   ├── AppNavigator.tsx         # Main app navigation
    │   ├── AuthNavigator.tsx        # Authentication navigation
    │   ├── constants.ts             # Navigation constants
    │   ├── index.ts                 # Navigation exports
    │   ├── NavigationGuard.tsx      # Route protection
    │   └── NavigationService.ts     # Navigation utilities
    ├── screens/                     # Screen components
    │   ├── add/                     # Product addition screens
    │   ├── auth/                    # Authentication screens
    │   ├── chat/                    # Chat-related screens
    │   ├── home/                    # Home and product screens
    │   ├── profile/                 # Profile and settings screens
    │   ├── search/                  # Search functionality screens
    │   └── SplashScreen.tsx         # App splash screen
    ├── services/                    # API services
    │   ├── addresses.service.ts     # Address management
    │   ├── api.ts                   # Base API client
    │   ├── auth.service.ts          # Authentication service
    │   ├── cart.service.ts          # Shopping cart service
    │   ├── chat.service.ts          # Chat service
    │   ├── imageUpload.service.ts   # Image upload service
    │   ├── index.ts                 # Service exports
    │   ├── notifications.service.ts # Notifications service
    │   ├── orders.service.ts        # Order management service
    │   ├── products.service.ts      # Product service
    │   ├── rental-requests.service.ts # Rental requests service
    │   ├── users.service.ts         # User management service
    │   └── websocket.service.ts     # WebSocket service
    ├── store/                       # Redux store
    │   ├── index.ts                 # Store configuration
    │   └── slices/                  # Redux slices
    │       ├── addresses.slice.ts   # Address state management
    │       ├── auth.slice.ts        # Authentication state
    │       ├── cart.slice.ts        # Cart state management
    │       ├── chat.slice.ts        # Chat state management
    │       ├── index.ts             # Slice exports
    │       ├── notifications.slice.ts # Notifications state
    │       ├── orders.slice.ts      # Orders state management
    │       ├── products.slice.ts    # Products state management
    │       ├── rental-requests.slice.ts # Rental requests state
    │       └── users.slice.ts       # User state management
    ├── types/                       # TypeScript type definitions
    │   ├── api.ts                   # API-related types
    │   └── navigation.ts            # Navigation types
    └── utils/                       # Utility functions
        ├── index.ts                 # Utility exports
        └── storage.ts               # Storage utilities
```

## Setup Guide

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Khetiwala-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Environment Setup**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Start the development server**
   ```bash
   npm start
   # or
   yarn start
   ```

5. **Run on specific platforms**
   ```bash
   # Android
   npm run android
   
   # iOS
   npm run ios
   
   # Web
   npm run web
   ```

### Environment Variables
Create a `.env` file with the following variables:
```env
API_BASE_URL=http://localhost:3000/api
WS_URL=ws://localhost:3000
```

## Component Details

### Screen Components

#### Authentication Screens
- **LoginScreen**: User login with email/password validation
- **SignupScreen**: User registration with form validation

#### Home Screens
- **HomeScreen**: Main dashboard with product listings and search
- **ProductDetailsScreen**: Detailed product view with add to cart
- **CartScreen**: Shopping cart management
- **CheckoutScreen**: Order checkout process with real cart and address data
- **MyOrdersScreen**: Order history and tracking
- **OrderDetailsScreen**: Individual order details
- **AddAddressScreen**: Add new delivery address
- **MyAddressesScreen**: Manage saved addresses
- **AddressEditScreen**: Edit existing addresses

#### Product Management Screens
- **AddProductScreen**: Add new product listing
- **AddProductDetailsScreen**: Product details form
- **MyProductsScreen**: Manage user's product listings
- **ProductEditScreen**: Edit existing products
- **ProductSavedScreen**: Success confirmation

#### Chat Screens
- **ChatsScreen**: List of conversations with real-time data from Redux store
- **ChatScreen**: Individual chat interface
- **ChatSettingsScreen**: Chat configuration
- **CustomerSupportScreen**: Support chat

#### Profile Screens
- **ProfileScreen**: User profile overview
- **EditProfileScreen**: Profile editing
- **SettingsScreen**: App settings
- **FAQScreen**: Frequently asked questions with static FAQ data
- **CustomerServiceScreen**: Customer support
- **NotificationsScreen**: Notification management
- **RentalRequestsScreen**: Rental request management

#### Search Screens
- **SearchScreen**: Product search interface
- **SearchResultsScreen**: Search results display with real product data from API

### Navigation Components

#### AppNavigator
- Bottom tab navigation with 5 main tabs
- Custom tab bar with badges for notifications and chat
- Stack navigation for each tab

#### AuthNavigator
- Stack navigation for authentication flow
- Login and Signup screens

### Custom Hooks

#### useImageUpload
- Handles image selection and upload
- Image compression and validation
- Progress tracking

#### useWebSocket
- WebSocket connection management
- Real-time message handling
- Connection status monitoring

## File Structure Details

### Configuration Files

#### `app.json`
Expo configuration including:
- App metadata (name, version, orientation)
- Platform-specific settings (iOS, Android, Web)
- Icon and splash screen configuration
- New Architecture enablement

#### `tsconfig.json`
TypeScript configuration:
- Strict mode enabled
- React Native JSX support
- Modern ES features
- Path resolution

### Service Layer

#### API Services
Each service follows a consistent pattern:
- **Base API client** (`api.ts`): Axios configuration with interceptors
- **Service classes**: Business logic for each domain
- **Error handling**: Standardized error responses
- **Type safety**: Full TypeScript support

#### Key Services
- **AuthService**: Login, signup, token management
- **ProductsService**: Product CRUD operations
- **CartService**: Shopping cart management
- **OrdersService**: Order processing and tracking
- **ChatService**: Real-time messaging
- **NotificationsService**: Push notification handling

### State Management

#### Redux Store Structure
```typescript
{
  auth: AuthState,           // User authentication
  users: UsersState,         // User profiles
  products: ProductsState,   // Product listings
  orders: OrdersState,       // Order management
  cart: CartState,          // Shopping cart
  addresses: AddressesState, // Delivery addresses
  chat: ChatState,          // Chat conversations
  notifications: NotificationsState, // Push notifications
  rentalRequests: RentalRequestsState // Rental management
}
```

#### Redux Slices
Each slice includes:
- **Initial state**: Default values
- **Async thunks**: API calls
- **Reducers**: State updates
- **Selectors**: Data access

## Navigation Architecture

### Navigation Structure
```
RootStack
├── Splash (SplashScreen)
├── Auth (AuthNavigator)
│   ├── Login
│   └── Signup
└── App (AppNavigator)
    ├── HomeStack
    │   ├── Home
    │   ├── ProductDetails
    │   ├── Cart
    │   ├── Checkout
    │   ├── AddAddress
    │   ├── OrderSuccess
    │   ├── MyOrders
    │   ├── OrderDetails
    │   ├── MyAddresses
    │   └── AddressEdit
    ├── SearchStack
    │   ├── Search
    │   └── SearchResults
    ├── AddStack
    │   ├── AddProduct
    │   ├── AddProductDetails
    │   ├── ProductSaved
    │   ├── MyProducts
    │   └── ProductEdit
    ├── ChatStack
    │   ├── Chats
    │   ├── Chat
    │   ├── ChatSettings
    │   └── CustomerSupport
    └── ProfileStack
        ├── Profile
        ├── EditProfile
        ├── Settings
        ├── FAQ
        ├── CustomerService
        ├── Notifications
        └── RentalRequests
```

### Navigation Features
- **Type-safe navigation**: Full TypeScript support
- **Custom tab bar**: Badge support for notifications
- **Gesture navigation**: Swipe gestures enabled
- **Deep linking**: URL-based navigation support
- **Navigation guards**: Route protection based on auth state

## State Management

### Redux Toolkit Implementation

#### Store Configuration
```typescript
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
```

#### Async Thunks
Each slice includes async thunks for:
- **Data fetching**: GET requests
- **Data creation**: POST requests
- **Data updates**: PUT/PATCH requests
- **Data deletion**: DELETE requests

#### State Persistence
- **AsyncStorage**: Local data persistence
- **Token management**: Secure token storage
- **User preferences**: Settings persistence

## API Integration

### API Configuration
```typescript
export const API_CONFIG = {
  BASE_URL: __DEV__ 
    ? 'http://localhost:3000/api'
    : 'https://api.khetiwala.com/api',
  
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/login',
      SIGNUP: '/auth/signup',
      REFRESH: '/auth/refresh',
      // ... more endpoints
    },
    // ... other endpoint groups
  },
  
  REQUEST: {
    TIMEOUT: 10000,
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000,
  },
};
```

### API Client Features
- **Automatic token injection**: JWT token in headers
- **Request/Response interceptors**: Error handling
- **Token refresh**: Automatic token renewal
- **Error standardization**: Consistent error format
- **Retry logic**: Network failure handling

### WebSocket Integration
- **Real-time chat**: Instant messaging
- **Connection management**: Auto-reconnect
- **Message queuing**: Offline message handling
- **Status updates**: Online/offline indicators

## Workflow Chart

```mermaid
graph TD
    A[App Launch] --> B[Splash Screen]
    B --> C{User Authenticated?}
    C -->|No| D[Auth Navigator]
    C -->|Yes| E[App Navigator]
    
    D --> F[Login Screen]
    D --> G[Signup Screen]
    F --> H[Login API Call]
    G --> I[Signup API Call]
    H --> J{Login Success?}
    I --> K{Signup Success?}
    J -->|Yes| E
    J -->|No| L[Show Error]
    K -->|Yes| E
    K -->|No| M[Show Error]
    
    E --> N[Home Tab]
    E --> O[Search Tab]
    E --> P[Add Tab]
    E --> Q[Chat Tab]
    E --> R[Profile Tab]
    
    N --> S[Product List]
    S --> T[Product Details]
    T --> U[Add to Cart]
    U --> V[Cart Screen]
    V --> W[Checkout]
    W --> X[Order Success]
    
    O --> Y[Search Products]
    Y --> Z[Search Results]
    
    P --> AA[Add Product]
    AA --> BB[Product Details Form]
    BB --> CC[Save Product]
    
    Q --> DD[Chat List]
    DD --> EE[Individual Chat]
    
    R --> FF[Profile Management]
    FF --> GG[Settings]
    FF --> HH[Orders]
    FF --> II[Addresses]
```

## Development Guidelines

### Code Style
- **TypeScript**: Strict mode enabled
- **Functional components**: Use hooks over class components
- **Custom hooks**: Extract reusable logic
- **Error handling**: Comprehensive error boundaries
- **Loading states**: User feedback for async operations

### File Naming
- **Components**: PascalCase (e.g., `HomeScreen.tsx`)
- **Hooks**: camelCase with `use` prefix (e.g., `useImageUpload.ts`)
- **Services**: camelCase with `.service.ts` suffix
- **Types**: camelCase with `.ts` extension
- **Utils**: camelCase with `.ts` extension

### State Management Best Practices
- **Normalized state**: Flat data structure
- **Selective updates**: Minimize re-renders
- **Error handling**: Consistent error states
- **Loading states**: User experience optimization

### API Integration Guidelines
- **Type safety**: Full TypeScript coverage
- **Error handling**: User-friendly error messages
- **Loading states**: Visual feedback
- **Offline support**: Graceful degradation
- **Real data only**: No dummy data - all screens use live API data
- **Redux integration**: Proper state management with async thunks

## Deployment

### Development Build
```bash
# Start development server
npm start

# Run on specific platform
npm run android
npm run ios
npm run web
```

### Production Build
```bash
# Build for Android
expo build:android

# Build for iOS
expo build:ios

# Build for Web
expo build:web
```

### Environment Configuration
- **Development**: Local API endpoints
- **Staging**: Staging server endpoints
- **Production**: Production server endpoints

### App Store Deployment
1. **Configure app.json** with production settings
2. **Build production bundle**
3. **Submit to app stores**
4. **Configure push notifications**
5. **Set up analytics**

## Additional Features

### Internationalization
- **Multi-language support**: English and Hindi
- **Dynamic language switching**: Runtime language change
- **Localized content**: All user-facing text
- **RTL support**: Right-to-left language support

### Accessibility
- **Screen reader support**: VoiceOver/TalkBack
- **High contrast**: Visual accessibility
- **Large text**: Dynamic font scaling
- **Touch targets**: Minimum 44pt touch areas

### Performance Optimization
- **Image optimization**: Lazy loading and compression
- **Bundle splitting**: Code splitting for faster loads
- **Memory management**: Proper cleanup and disposal
- **Network optimization**: Request caching and batching

### Security
- **Token management**: Secure storage and refresh
- **Input validation**: Client-side validation
- **HTTPS enforcement**: Secure communication
- **Biometric authentication**: Touch ID/Face ID support



This documentation provides a comprehensive overview of the Khetiwala frontend project. For specific implementation details, refer to the individual source files and their inline documentation.
