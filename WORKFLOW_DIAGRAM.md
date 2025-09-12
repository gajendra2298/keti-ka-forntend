# Khetiwala Frontend - Workflow Diagram

## Application Flow Diagram

```
┌─────────────────┐
│   App Launch    │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│  Splash Screen  │
└─────────┬───────┘
          │
          ▼
    ┌─────────┐
    │ Auth?   │
    └────┬────┘
         │
    ┌────▼────┐        ┌──────────────┐
    │   No    │        │     Yes      │
    └────┬────┘        └──────┬───────┘
         │                    │
         ▼                    ▼
┌─────────────────┐    ┌─────────────────┐
│ Auth Navigator  │    │  App Navigator  │
└─────────┬───────┘    └─────────┬───────┘
          │                      │
          ▼                      ▼
    ┌─────────┐              ┌─────────┐
    │ Login   │              │  Home   │
    └────┬────┘              └────┬────┘
         │                        │
         ▼                        ▼
    ┌─────────┐              ┌─────────┐
    │ Signup  │              │ Search  │
    └─────────┘              └────┬────┘
                                  │
                                  ▼
                              ┌─────────┐
                              │   Add   │
                              └────┬────┘
                                   │
                                   ▼
                              ┌─────────┐
                              │  Chat   │
                              └────┬────┘
                                   │
                                   ▼
                              ┌─────────┐
                              │ Profile │
                              └─────────┘
```

## Detailed User Journey

### 1. Authentication Flow
```
User Opens App
       │
       ▼
   Splash Screen (2-3 seconds)
       │
       ▼
   Check Auth Status
       │
   ┌───▼───┐
   │  No   │
   └───┬───┘
       │
       ▼
   Login Screen
       │
   ┌───▼───┐
   │ Login │ ────► API Call ────► Success ────► App Navigator
   └───┬───┘
       │
       ▼
   Signup Screen
       │
   ┌───▼───┐
   │Signup │ ────► API Call ────► Success ────► App Navigator
   └───────┘
```

### 2. Main App Flow
```
App Navigator
       │
   ┌───▼───┐
   │ Home  │ ────► Product List (Real API) ────► Product Details ────► Add to Cart
   └───┬───┘
       │
   ┌───▼───┐
   │Search │ ────► Search Input ────► Search Results (Real API) ────► Product Details
   └───┬───┘
       │
   ┌───▼───┐
   │  Add  │ ────► Add Product Form ────► Product Details ────► Save Product
   └───┬───┘
       │
   ┌───▼───┐
   │ Chat  │ ────► Chat List (Real Data) ────► Individual Chat ────► Send Message
   └───┬───┘
       │
   ┌───▼───┐
   │Profile│ ────► Profile View ────► Edit Profile ────► Settings
   └───────┘
```

### 3. Shopping Flow
```
Home Screen
       │
       ▼
   Browse Products (Real API Data)
       │
       ▼
   Product Details
       │
   ┌───▼───┐
   │Add to │
   │ Cart  │
   └───┬───┘
       │
       ▼
   Cart Screen (Real Cart Data)
       │
       ▼
   Checkout Process
       │
       ▼
   Load Cart & Address (Redux)
       │
       ▼
   Add/Select Address (Real Address Data)
       │
       ▼
   Confirm Order
       │
       ▼
   Order Success
       │
       ▼
   Order Tracking
```

### 4. Product Management Flow
```
Add Tab
       │
       ▼
   Add Product Screen
       │
       ▼
   Product Details Form
       │
       ▼
   Upload Images
       │
       ▼
   Set Price & Description
       │
       ▼
   Save Product
       │
       ▼
   Product Saved Confirmation
       │
       ▼
   My Products List
```

### 5. Chat Flow
```
Chat Tab
       │
       ▼
   Load Conversations (Redux)
       │
       ▼
   Chat List (Real Data)
       │
       ▼
   Select Conversation
       │
       ▼
   Chat Screen
       │
       ▼
   Send Message
       │
       ▼
   Real-time Updates
       │
       ▼
   Message History
```

## State Management Flow

### Redux Store Updates
```
User Action
       │
       ▼
   Dispatch Action
       │
       ▼
   Redux Middleware
       │
       ▼
   API Call (if async)
       │
       ▼
   Update Store
       │
       ▼
   Component Re-render
       │
       ▼
   UI Update
```

### Authentication State
```
App Start
       │
       ▼
   Check AsyncStorage
       │
   ┌───▼───┐
   │Token  │
   │Found? │
   └───┬───┘
       │
   ┌───▼───┐
   │  Yes  │ ────► Set Authenticated State
   └───┬───┘
       │
   ┌───▼───┐
   │  No   │ ────► Set Unauthenticated State
   └───────┘
```

## API Integration Flow

### Request Flow
```
Component Action
       │
       ▼
   Redux Thunk
       │
       ▼
   API Service
       │
       ▼
   Axios Request
       │
       ▼
   Request Interceptor (Add Token)
       │
       ▼
   Server Response
       │
       ▼
   Response Interceptor (Handle Errors)
       │
       ▼
   Update Redux Store
       │
       ▼
   Component Update
```

### Error Handling Flow
```
API Request
       │
       ▼
   Network Error?
       │
   ┌───▼───┐
   │  Yes  │ ────► Show Network Error
   └───┬───┘
       │
   ┌───▼───┐
   │  No   │
   └───┬───┘
       │
       ▼
   HTTP Error?
       │
   ┌───▼───┐
   │  Yes  │ ────► Show HTTP Error
   └───┬───┘
       │
   ┌───▼───┐
   │  No   │ ────► Success Response
   └───────┘
```

## Navigation Flow

### Tab Navigation
```
Bottom Tab Navigator
       │
   ┌───▼───┐
   │ Home  │ ────► Home Stack Navigator
   └───┬───┘
       │
   ┌───▼───┐
   │Search │ ────► Search Stack Navigator
   └───┬───┘
       │
   ┌───▼───┐
   │  Add  │ ────► Add Stack Navigator
   └───┬───┘
       │
   ┌───▼───┐
   │ Chat  │ ────► Chat Stack Navigator
   └───┬───┘
       │
   ┌───▼───┐
   │Profile│ ────► Profile Stack Navigator
   └───────┘
```

### Stack Navigation (Example: Home Stack)
```
Home Stack Navigator
       │
       ▼
   Home Screen
       │
       ▼
   Product Details Screen
       │
       ▼
   Cart Screen
       │
       ▼
   Checkout Screen
       │
       ▼
   Order Success Screen
```

## Real-time Features Flow

### WebSocket Connection
```
App Start
       │
       ▼
   Initialize WebSocket
       │
       ▼
   Connect to Server
       │
       ▼
   Authentication
       │
       ▼
   Listen for Messages
       │
       ▼
   Handle Real-time Updates
       │
       ▼
   Update UI
```

### Chat Message Flow
```
User Types Message
       │
       ▼
   Send via WebSocket
       │
       ▼
   Server Receives
       │
       ▼
   Broadcast to Recipient
       │
       ▼
   Recipient Receives
       │
       ▼
   Update Chat UI
       │
       ▼
   Show Message
```

## Error Handling Flow

### Global Error Handling
```
Error Occurs
       │
       ▼
   Error Boundary
       │
       ▼
   Log Error
       │
       ▼
   Show Error Screen
       │
       ▼
   Retry Option
       │
       ▼
   User Action
```

### API Error Handling
```
API Call Fails
       │
       ▼
   Catch Error
       │
       ▼
   Parse Error Response
       │
       ▼
   Update Redux State
       │
       ▼
   Show Error Message
       │
       ▼
   User Acknowledges
       │
       ▼
   Clear Error State
```

## Data Integration Flow (Updated)

### Real Data Integration
```
Component Mount
       │
       ▼
   Dispatch Redux Action
       │
       ▼
   API Service Call
       │
       ▼
   Server Response
       │
       ▼
   Update Redux Store
       │
       ▼
   Component Re-render
       │
       ▼
   Display Real Data
```

### Screen-Specific Data Flow

#### ChatsScreen Data Flow
```
ChatsScreen Mount
       │
       ▼
   dispatch(getConversations())
       │
       ▼
   ChatService.getConversations()
       │
       ▼
   API Call: GET /chat/conversations
       │
       ▼
   Update chat.conversations in Redux
       │
       ▼
   Component re-renders with real data
       │
       ▼
   Display conversation list
```

#### SearchResultsScreen Data Flow
```
SearchResultsScreen Mount
       │
       ▼
   dispatch(getAllProducts())
       │
       ▼
   ProductsService.getAllProducts()
       │
       ▼
   API Call: GET /products
       │
       ▼
   Filter products by search query
       │
       ▼
   Update local filteredProducts state
       │
       ▼
   Display filtered results
```

#### CheckoutScreen Data Flow
```
CheckoutScreen Mount
       │
       ▼
   dispatch(getCart()) + dispatch(getActiveAddress())
       │
       ▼
   CartService.getCart() + AddressService.getActiveAddress()
       │
       ▼
   API Calls: GET /cart + GET /addresses/active
       │
       ▼
   Update cart + addresses in Redux
       │
       ▼
   Component re-renders with real data
       │
       ▼
   Display cart items and address
```

### Loading States Flow
```
User Action
       │
       ▼
   Show Loading State
       │
       ▼
   API Call in Progress
       │
       ▼
   ┌───▼───┐
   │Success│ ────► Hide Loading ────► Show Data
   └───┬───┘
       │
   ┌───▼───┐
   │ Error │ ────► Hide Loading ────► Show Error Message
   └───────┘
```

### Empty States Flow
```
Data Loaded
       │
       ▼
   Check Data Length
       │
   ┌───▼───┐
   │ > 0   │ ────► Display Data List
   └───┬───┘
       │
   ┌───▼───┐
   │ = 0   │ ────► Display Empty State
   └───────┘
```

## Updated Features

### No More Dummy Data
- **All screens** now use real API data
- **Loading states** for better user experience
- **Error handling** with user-friendly messages
- **Empty states** when no data is available
- **Real-time updates** through Redux store

### Enhanced User Experience
- **Loading indicators** during data fetching
- **Error messages** for failed API calls
- **Empty state messages** when no data exists
- **Proper navigation** with real IDs
- **Type-safe** data handling throughout

This workflow diagram provides a comprehensive view of how the Khetiwala frontend application flows from user interactions to data updates and UI changes, now with complete real data integration.
