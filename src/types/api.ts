// Base API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// User Types
export enum UserRole {
  FARMER = 'farmer',
  ADMIN = 'admin',
  SUPPORT = 'support',
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserDto {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
}

export interface UpdateUserDto {
  name?: string;
  email?: string;
  phone?: string;
  isActive?: boolean;
}

// Auth Types
export interface LoginDto {
  email: string;
  password: string;
}

export interface SignupDto {
  name: string;
  email: string;
  phone: string;
  password: string;
  role?: UserRole;
}

export interface AuthResponse {
  access_token: string;
  user: User;
  expiresIn: number;
}

export interface RefreshTokenResponse {
  access_token: string;
}

// Product Types
export enum ProductType {
  SALE = 'sale',
  RENT = 'rent',
  BOTH = 'both',
}

export enum ProductStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  RENTED = 'rented',
  SOLD = 'sold',
}

export interface Product {
  id: string;
  _id?: string; // MongoDB ObjectId from backend
  title: string;
  description: string;
  price: number;
  rentalPrice?: number;
  image: string;
  additionalImages?: string[];
  createdBy: string;
  productType: ProductType;
  status: ProductStatus;
  isAvailable: boolean;
  quantity: number;
  category?: string;
  condition?: string;
  location?: string;
  rentalCount: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductDto {
  title: string;
  description: string;
  price: number;
  rentalPrice?: number;
  image: string;
  additionalImages?: string[];
  productType?: ProductType;
  isAvailable?: boolean;
  quantity?: number;
  category?: string;
  condition?: string;
  location?: string;
}

export interface UpdateProductDto {
  title?: string;
  description?: string;
  price?: number;
  rentalPrice?: number;
  image?: string;
  additionalImages?: string[];
  productType?: ProductType;
  isAvailable?: boolean;
  quantity?: number;
  category?: string;
  condition?: string;
  location?: string;
}

// Order Types
export enum OrderStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export interface OrderItem {
  product: Product;
  seller: User;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  _id?: string; // MongoDB ObjectId from backend
  user: User;
  products: OrderItem[]; // Changed from items to products to match backend
  totalPrice: number; // Changed from totalAmount to totalPrice to match backend
  status: OrderStatus;
  shippingAddress: {
    fullName: string;
    phoneNumber: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
    addressType?: string;
  };
  orderNumber?: string;
  createdAt: string;
  updatedAt: string;
  // Legacy support
  items?: OrderItem[]; // Keep for backward compatibility
  totalAmount?: number; // Keep for backward compatibility
}

export interface CreateOrderDto {
  products: CreateOrderItemDto[];
  totalPrice: number;
  shippingAddress: {
    fullName: string;
    phoneNumber: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
    addressType?: string;
  };
}

export interface CreateOrderItemDto {
  product: string; // Product ID as string
  quantity: number;
  price: number;
}

export interface UpdateOrderDto {
  status?: OrderStatus;
}

// Cart Types
export interface CartItem {
  id: string;
  _id?: string; // MongoDB ObjectId from backend
  product: Product;
  quantity: number;
  price: number;
  itemType: CartItemType;
  rentalStartDate?: string;
  rentalEndDate?: string;
  rentalDays?: number;
}

export interface Cart {
  id: string;
  _id?: string; // MongoDB ObjectId from backend
  userId: string;
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  totalRentalPrice: number;
  totalAmount: number; // Computed field for frontend compatibility
  createdAt: string;
  updatedAt: string;
}

export enum CartItemType {
  SALE = 'sale',
  RENT = 'rent',
}

export interface AddToCartDto {
  productId: string;
  quantity: number;
  itemType: CartItemType;
  rentalStartDate?: string;
  rentalEndDate?: string;
}

export interface UpdateCartItemDto {
  quantity: number;
}

// Address Types
export enum AddressType {
  HOME = 'home',
  WORK = 'work',
  OTHER = 'other',
}

export interface Address {
  id: string;
  _id?: string; // MongoDB ObjectId from backend
  user?: User;
  fullName: string;
  phoneNumber: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  addressType?: AddressType;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAddressDto {
  fullName: string;
  phoneNumber: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  addressType?: AddressType;
  isActive?: boolean;
}

export interface UpdateAddressDto {
  fullName?: string;
  phoneNumber?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  addressType?: AddressType;
  isActive?: boolean;
}

// Chat Types
export interface Message {
  id: string;
  sender: User;
  recipient?: User;
  content: string;
  type: 'text' | 'image' | 'file';
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMessageDto {
  recipientId: string;
  content: string;
  messageType?: 'text' | 'image' | 'file';
  chatType?: 'user_to_user' | 'user_to_support';
  relatedProduct?: string;
}

export interface Conversation {
  userId: string;
  userName: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  relatedProduct?: string;
  product?: Product;
  chatType?: string;
  lastMessageType?: string;
}

// Notification Types
export enum NotificationType {
  ORDER_UPDATE = 'order_update',
  RENTAL_REQUEST = 'rental_request',
  CHAT_MESSAGE = 'chat_message',
  SYSTEM = 'system',
}

export interface Notification {
  id: string;
  user: User;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  data?: any;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNotificationDto {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  data?: any;
}

// Rental Request Types
export enum RentalRequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export interface RentalRequest {
  id: string;
  requester: User;
  product: Product;
  owner: User;
  startDate: string;
  endDate: string;
  totalAmount: number;
  status: RentalRequestStatus;
  message?: string;
  address: Address;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRentalRequestDto {
  productId: string;
  startDate: string;
  endDate: string;
  message?: string;
  addressId: string;
}

export interface UpdateRentalRequestDto {
  status?: RentalRequestStatus;
  message?: string;
}

export interface RentalStats {
  totalRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  completedRequests: number;
  totalEarnings: number;
}

// Error Types
export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
  details?: any;
}

// Loading States
export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

// Redux State Types
export interface RootState {
  auth: AuthState;
  users: UsersState;
  products: ProductsState;
  orders: OrdersState;
  cart: CartState;
  addresses: AddressesState;
  chat: ChatState;
  notifications: NotificationsState;
  rentalRequests: RentalRequestsState;
}

export interface AuthState extends LoadingState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  tokenExpiry: number | null;
}

export interface UsersState extends LoadingState {
  users: User[];
  currentUser: User | null;
}

export interface ProductsState extends LoadingState {
  products: Product[];
  myProducts: Product[];
  currentProduct: Product | null;
}

export interface OrdersState extends LoadingState {
  orders: Order[];
  myOrders: Order[];
  currentOrder: Order | null;
}

export interface CartState extends LoadingState {
  cart: Cart | null;
  itemCount: number;
}

export interface AddressesState extends LoadingState {
  addresses: Address[];
  activeAddress: Address | null;
}

export interface ChatState extends LoadingState {
  messages: Message[];
  conversations: Conversation[];
  orderConversations: Conversation[];
  currentConversation: string | null;
}

export interface NotificationsState extends LoadingState {
  notifications: Notification[];
  unreadCount: number;
}

export interface RentalRequestsState extends LoadingState {
  myRequests: RentalRequest[];
  myProductRequests: RentalRequest[];
  currentRequest: RentalRequest | null;
  stats: RentalStats | null;
}
