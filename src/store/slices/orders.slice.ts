import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { OrdersState, Order, CreateOrderDto, UpdateOrderDto } from '../../types/api';
import { OrdersService } from '../../services/orders.service';

// Initial state
const initialState: OrdersState = {
  orders: [],
  myOrders: [],
  currentOrder: null,
  isLoading: false,
  error: null,
};

// Ensure initial state arrays are always properly initialized
if (!Array.isArray(initialState.orders)) {
  initialState.orders = [];
}
if (!Array.isArray(initialState.myOrders)) {
  initialState.myOrders = [];
}

// Async thunks
export const getAllOrders = createAsyncThunk(
  'orders/getAllOrders',
  async (_, { rejectWithValue }) => {
    try {
      const orders = await OrdersService.getAllOrders();
      return orders;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch orders');
    }
  }
);

export const getMyOrders = createAsyncThunk(
  'orders/getMyOrders',
  async (_, { rejectWithValue }) => {
    try {
      const orders = await OrdersService.getMyOrders();
      return orders;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch my orders');
    }
  }
);

export const getOrderById = createAsyncThunk(
  'orders/getOrderById',
  async (id: string, { rejectWithValue }) => {
    try {
      const order = await OrdersService.getOrderById(id);
      return order;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch order');
    }
  }
);

export const createOrder = createAsyncThunk(
  'orders/createOrder',
  async (orderData: CreateOrderDto, { rejectWithValue }) => {
    try {
      const order = await OrdersService.createOrder(orderData);
      return order;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create order');
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  'orders/updateOrderStatus',
  async ({ id, orderData }: { id: string; orderData: UpdateOrderDto }, { rejectWithValue }) => {
    try {
      const order = await OrdersService.updateOrderStatus(id, orderData);
      return order;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update order status');
    }
  }
);

export const deleteOrder = createAsyncThunk(
  'orders/deleteOrder',
  async (id: string, { rejectWithValue }) => {
    try {
      await OrdersService.deleteOrder(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete order');
    }
  }
);

// Orders slice
const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
    setCurrentOrder: (state, action: PayloadAction<Order>) => {
      state.currentOrder = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Get All Orders
    builder
      .addCase(getAllOrders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getAllOrders.fulfilled, (state, action: PayloadAction<any>) => {
        // Handle wrapped response from backend
        const ordersData = action.payload.data || action.payload;
        state.isLoading = false;
        state.orders = Array.isArray(ordersData) ? ordersData : [];
        state.error = null;
      })
      .addCase(getAllOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Get My Orders
    builder
      .addCase(getMyOrders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getMyOrders.fulfilled, (state, action: PayloadAction<any>) => {
        console.log('getMyOrders.fulfilled - action.payload:', action.payload);
        console.log('getMyOrders.fulfilled - payload type:', typeof action.payload);
        
        // Handle wrapped response from backend
        const ordersData = action.payload.data || action.payload;
        console.log('getMyOrders.fulfilled - extracted orders data:', ordersData);
        console.log('getMyOrders.fulfilled - orders is array:', Array.isArray(ordersData));
        
        state.isLoading = false;
        state.myOrders = Array.isArray(ordersData) ? ordersData : [];
        console.log('getMyOrders.fulfilled - state.myOrders after update:', state.myOrders);
        state.error = null;
      })
      .addCase(getMyOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Get Order By ID
    builder
      .addCase(getOrderById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getOrderById.fulfilled, (state, action: PayloadAction<any>) => {
        // Handle wrapped response from backend
        const orderData = action.payload.data || action.payload;
        state.isLoading = false;
        state.currentOrder = orderData;
        state.error = null;
      })
      .addCase(getOrderById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Create Order
    builder
      .addCase(createOrder.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action: PayloadAction<any>) => {
        // Handle wrapped response from backend
        const orderData = action.payload.data || action.payload;
        state.isLoading = false;
        // Ensure myOrders is always an array
        if (!Array.isArray(state.myOrders)) {
          state.myOrders = [];
        }
        state.myOrders.push(orderData);
        state.error = null;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update Order Status
    builder
      .addCase(updateOrderStatus.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action: PayloadAction<any>) => {
        // Handle wrapped response from backend
        const orderData = action.payload.data || action.payload;
        state.isLoading = false;
        // Ensure myOrders is always an array
        if (!Array.isArray(state.myOrders)) {
          state.myOrders = [];
        }
        const index = state.myOrders.findIndex(o => o.id === orderData.id || o._id === orderData._id);
        if (index !== -1) {
          state.myOrders[index] = orderData;
        }
        if (state.currentOrder?.id === orderData.id || state.currentOrder?._id === orderData._id) {
          state.currentOrder = orderData;
        }
        state.error = null;
      })
      .addCase(updateOrderStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Delete Order
    builder
      .addCase(deleteOrder.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteOrder.fulfilled, (state, action: PayloadAction<string>) => {
        state.isLoading = false;
        // Ensure myOrders is always an array
        if (!Array.isArray(state.myOrders)) {
          state.myOrders = [];
        }
        state.myOrders = state.myOrders.filter(o => o.id !== action.payload);
        if (state.currentOrder?.id === action.payload) {
          state.currentOrder = null;
        }
        state.error = null;
      })
      .addCase(deleteOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearCurrentOrder, setCurrentOrder } = ordersSlice.actions;
export default ordersSlice.reducer;
