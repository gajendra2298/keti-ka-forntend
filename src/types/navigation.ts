export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  App: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
  ResetPassword: { token: string };
};

export type AppTabParamList = {
  HomeStack: undefined;
  SearchStack: undefined;
  AddStack: undefined;
  ChatStack: undefined;
  ProfileStack: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  ProductDetails: { productId: string };
  Cart: undefined;
  Checkout: undefined;
  AddAddress: undefined;
  OrderSuccess: { orderId: string };
  MyOrders: undefined;
  OrderDetails: { orderId: string };
  MyAddresses: undefined;
  AddressEdit: { address: any };
  CategoryProducts: { categoryId: string; categoryName: string };
  SellerProfile: { sellerId: string };
};

export type SearchStackParamList = {
  Search: undefined;
  SearchResults: { query: string; filters?: any };
  FilterScreen: { onApplyFilters: (filters: any) => void };
  CategoryScreen: undefined;
};

export type AddStackParamList = {
  AddProduct: undefined;
  AddProductDetails: undefined;
  ProductSaved: { productId: string };
  MyProducts: undefined;
  ProductEdit: { product: any };
  ProductAnalytics: { productId: string };
};

export type ChatStackParamList = {
  Chats: undefined;
  Chat: { chatId: string; userName: string; recipientId: string };
  ChatSettings: { chatId: string };
  CustomerSupport: undefined;
  NewChat: undefined;
};

export type ProfileStackParamList = {
  Profile: undefined;
  EditProfile: undefined;
  Settings: undefined;
  FAQ: undefined;
  CustomerService: undefined;
  Notifications: undefined;
  RentalRequests: undefined;
  SellerDashboard: undefined;
  About: undefined;
  PrivacyPolicy: undefined;
  TermsOfService: undefined;
  Help: undefined;
  LanguageSettings: undefined;
  ThemeSettings: undefined;
};

// Navigation parameter types for better type safety
export type NavigationParams = {
  // Product related
  productId: string;
  product: any;
  categoryId: string;
  categoryName: string;
  
  // Order related
  orderId: string;
  order: any;
  
  // Address related
  address: any;
  addressId: string;
  
  // Chat related
  chatId: string;
  userName: string;
  recipientId: string;
  
  // User related
  userId: string;
  sellerId: string;
  
  // Search related
  query: string;
  filters: any;
  
  // General
  token: string;
  onApplyFilters: (filters: any) => void;
};
