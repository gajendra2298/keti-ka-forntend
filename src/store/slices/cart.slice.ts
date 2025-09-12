import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { CartState, Cart, AddToCartDto, UpdateCartItemDto } from '../../types/api';
import { CartService } from '../../services/cart.service';

// Initial state
const initialState: CartState = {
  cart: null,
  itemCount: 0,
  isLoading: false,
  error: null,
};

// Async thunks
export const getCart = createAsyncThunk(
  'cart/getCart',
  async (_, { rejectWithValue }) => {
    try {
      const cart = await CartService.getCart();
      return cart;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch cart');
    }
  }
);

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async (itemData: AddToCartDto, { rejectWithValue }) => {
    try {
      const cart = await CartService.addToCart(itemData);
      return cart;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to add item to cart');
    }
  }
);

export const updateCartItem = createAsyncThunk(
  'cart/updateCartItem',
  async ({ itemId, itemData }: { itemId: string; itemData: UpdateCartItemDto }, { rejectWithValue }) => {
    try {
      const cart = await CartService.updateCartItem(itemId, itemData);
      return cart;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update cart item');
    }
  }
);

export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async (itemId: string, { rejectWithValue }) => {
    try {
      const cart = await CartService.removeFromCart(itemId);
      return cart;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to remove item from cart');
    }
  }
);

export const clearCart = createAsyncThunk(
  'cart/clearCart',
  async (_, { rejectWithValue }) => {
    try {
      const cart = await CartService.clearCart();
      return cart;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to clear cart');
    }
  }
);

// Cart slice
const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    updateItemCount: (state, action: PayloadAction<number>) => {
      state.itemCount = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Get Cart
    builder
      .addCase(getCart.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getCart.fulfilled, (state, action: PayloadAction<any>) => {
        state.isLoading = false;
        console.log('Cart data received:', JSON.stringify(action.payload, null, 2));
        
        // Extract cart data from API response wrapper
        const cartData = action.payload.data || action.payload;
        console.log('Extracted cart data:', JSON.stringify(cartData, null, 2));
        
        // Transform cart items to ensure they have both id and _id
        const transformedItems = cartData.items?.map((item: any) => ({
          ...item,
          id: item._id || item.id, // Ensure id is available
          product: {
            ...item.product,
            id: item.product._id || item.product.id, // Ensure product id is available
          }
        })) || [];
        
        // Compute totalAmount for frontend compatibility
        const cart = {
          ...cartData,
          id: cartData._id || cartData.id, // Ensure cart id is available
          items: transformedItems,
          totalAmount: (cartData.totalPrice || 0) + (cartData.totalRentalPrice || 0)
        };
        
        console.log('Transformed cart:', JSON.stringify(cart, null, 2));
        state.cart = cart;
        state.itemCount = Array.isArray(transformedItems) 
          ? transformedItems.reduce((total, item) => total + item.quantity, 0)
          : 0;
        state.error = null;
      })
      .addCase(getCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Add To Cart
    builder
      .addCase(addToCart.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(addToCart.fulfilled, (state, action: PayloadAction<any>) => {
        state.isLoading = false;
        console.log('Add to cart response:', JSON.stringify(action.payload, null, 2));
        
        // Extract cart data from API response wrapper
        const cartData = action.payload.data || action.payload;
        console.log('Extracted cart data after add:', JSON.stringify(cartData, null, 2));
        
        // Transform cart items to ensure they have both id and _id
        const transformedItems = cartData.items?.map((item: any) => ({
          ...item,
          id: item._id || item.id, // Ensure id is available
          product: {
            ...item.product,
            id: item.product._id || item.product.id, // Ensure product id is available
          }
        })) || [];
        
        // Compute totalAmount for frontend compatibility
        const cart = {
          ...cartData,
          id: cartData._id || cartData.id, // Ensure cart id is available
          items: transformedItems,
          totalAmount: (cartData.totalPrice || 0) + (cartData.totalRentalPrice || 0)
        };
        
        console.log('Transformed cart after add:', JSON.stringify(cart, null, 2));
        state.cart = cart;
        state.itemCount = Array.isArray(transformedItems) 
          ? transformedItems.reduce((total, item) => total + item.quantity, 0)
          : 0;
        state.error = null;
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update Cart Item
    builder
      .addCase(updateCartItem.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateCartItem.fulfilled, (state, action: PayloadAction<any>) => {
        state.isLoading = false;
        
        // Extract cart data from API response wrapper
        const cartData = action.payload.data || action.payload;
        
        // Transform cart items to ensure they have both id and _id
        const transformedItems = cartData.items?.map((item: any) => ({
          ...item,
          id: item._id || item.id, // Ensure id is available
          product: {
            ...item.product,
            id: item.product._id || item.product.id, // Ensure product id is available
          }
        })) || [];
        
        // Compute totalAmount for frontend compatibility
        const cart = {
          ...cartData,
          id: cartData._id || cartData.id, // Ensure cart id is available
          items: transformedItems,
          totalAmount: (cartData.totalPrice || 0) + (cartData.totalRentalPrice || 0)
        };
        
        state.cart = cart;
        state.itemCount = Array.isArray(transformedItems) 
          ? transformedItems.reduce((total, item) => total + item.quantity, 0)
          : 0;
        state.error = null;
      })
      .addCase(updateCartItem.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Remove From Cart
    builder
      .addCase(removeFromCart.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(removeFromCart.fulfilled, (state, action: PayloadAction<any>) => {
        state.isLoading = false;
        
        // Extract cart data from API response wrapper
        const cartData = action.payload.data || action.payload;
        
        // Transform cart items to ensure they have both id and _id
        const transformedItems = cartData.items?.map((item: any) => ({
          ...item,
          id: item._id || item.id, // Ensure id is available
          product: {
            ...item.product,
            id: item.product._id || item.product.id, // Ensure product id is available
          }
        })) || [];
        
        // Compute totalAmount for frontend compatibility
        const cart = {
          ...cartData,
          id: cartData._id || cartData.id, // Ensure cart id is available
          items: transformedItems,
          totalAmount: (cartData.totalPrice || 0) + (cartData.totalRentalPrice || 0)
        };
        
        state.cart = cart;
        state.itemCount = Array.isArray(transformedItems) 
          ? transformedItems.reduce((total, item) => total + item.quantity, 0)
          : 0;
        state.error = null;
      })
      .addCase(removeFromCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Clear Cart
    builder
      .addCase(clearCart.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(clearCart.fulfilled, (state, action: PayloadAction<any>) => {
        state.isLoading = false;
        
        // Extract cart data from API response wrapper
        const cartData = action.payload.data || action.payload;
        
        // Transform cart items to ensure they have both id and _id
        const transformedItems = cartData.items?.map((item: any) => ({
          ...item,
          id: item._id || item.id, // Ensure id is available
          product: {
            ...item.product,
            id: item.product._id || item.product.id, // Ensure product id is available
          }
        })) || [];
        
        // Compute totalAmount for frontend compatibility
        const cart = {
          ...cartData,
          id: cartData._id || cartData.id, // Ensure cart id is available
          items: transformedItems,
          totalAmount: (cartData.totalPrice || 0) + (cartData.totalRentalPrice || 0)
        };
        
        state.cart = cart;
        state.itemCount = Array.isArray(transformedItems) 
          ? transformedItems.reduce((total, item) => total + item.quantity, 0)
          : 0;
        state.error = null;
      })
      .addCase(clearCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, updateItemCount } = cartSlice.actions;
export default cartSlice.reducer;
