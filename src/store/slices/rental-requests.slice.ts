import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RentalRequestsState, RentalRequest, CreateRentalRequestDto, UpdateRentalRequestDto, RentalStats } from '../../types/api';
import { RentalRequestsService } from '../../services/rental-requests.service';

// Initial state
const initialState: RentalRequestsState = {
  myRequests: [],
  myProductRequests: [],
  currentRequest: null,
  stats: null,
  isLoading: false,
  error: null,
};

// Async thunks
export const createRentalRequest = createAsyncThunk(
  'rentalRequests/createRentalRequest',
  async (requestData: CreateRentalRequestDto, { rejectWithValue }) => {
    try {
      const request = await RentalRequestsService.createRentalRequest(requestData);
      return request;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create rental request');
    }
  }
);

export const getMyRequests = createAsyncThunk(
  'rentalRequests/getMyRequests',
  async (_, { rejectWithValue }) => {
    try {
      const requests = await RentalRequestsService.getMyRequests();
      return requests;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch my requests');
    }
  }
);

export const getMyProductRequests = createAsyncThunk(
  'rentalRequests/getMyProductRequests',
  async (_, { rejectWithValue }) => {
    try {
      const requests = await RentalRequestsService.getMyProductRequests();
      return requests;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch my product requests');
    }
  }
);

export const getRentalStats = createAsyncThunk(
  'rentalRequests/getRentalStats',
  async (_, { rejectWithValue }) => {
    try {
      const stats = await RentalRequestsService.getRentalStats();
      return stats;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch rental stats');
    }
  }
);

export const getRentalRequest = createAsyncThunk(
  'rentalRequests/getRentalRequest',
  async (id: string, { rejectWithValue }) => {
    try {
      const request = await RentalRequestsService.getRentalRequest(id);
      return request;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch rental request');
    }
  }
);

export const updateRentalRequest = createAsyncThunk(
  'rentalRequests/updateRentalRequest',
  async ({ id, requestData }: { id: string; requestData: UpdateRentalRequestDto }, { rejectWithValue }) => {
    try {
      const request = await RentalRequestsService.updateRentalRequest(id, requestData);
      return request;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update rental request');
    }
  }
);

export const deleteRentalRequest = createAsyncThunk(
  'rentalRequests/deleteRentalRequest',
  async (id: string, { rejectWithValue }) => {
    try {
      await RentalRequestsService.deleteRentalRequest(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete rental request');
    }
  }
);

// Rental Requests slice
const rentalRequestsSlice = createSlice({
  name: 'rentalRequests',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentRequest: (state) => {
      state.currentRequest = null;
    },
    setCurrentRequest: (state, action: PayloadAction<RentalRequest>) => {
      state.currentRequest = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Create Rental Request
    builder
      .addCase(createRentalRequest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createRentalRequest.fulfilled, (state, action: PayloadAction<RentalRequest>) => {
        state.isLoading = false;
        state.myRequests.push(action.payload);
        state.error = null;
      })
      .addCase(createRentalRequest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Get My Requests
    builder
      .addCase(getMyRequests.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getMyRequests.fulfilled, (state, action: PayloadAction<RentalRequest[]>) => {
        state.isLoading = false;
        state.myRequests = action.payload;
        state.error = null;
      })
      .addCase(getMyRequests.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Get My Product Requests
    builder
      .addCase(getMyProductRequests.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getMyProductRequests.fulfilled, (state, action: PayloadAction<RentalRequest[]>) => {
        state.isLoading = false;
        state.myProductRequests = action.payload;
        state.error = null;
      })
      .addCase(getMyProductRequests.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Get Rental Stats
    builder
      .addCase(getRentalStats.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getRentalStats.fulfilled, (state, action: PayloadAction<RentalStats>) => {
        state.isLoading = false;
        state.stats = action.payload;
        state.error = null;
      })
      .addCase(getRentalStats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Get Rental Request
    builder
      .addCase(getRentalRequest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getRentalRequest.fulfilled, (state, action: PayloadAction<RentalRequest>) => {
        state.isLoading = false;
        state.currentRequest = action.payload;
        state.error = null;
      })
      .addCase(getRentalRequest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update Rental Request
    builder
      .addCase(updateRentalRequest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateRentalRequest.fulfilled, (state, action: PayloadAction<RentalRequest>) => {
        state.isLoading = false;
        // Update in myRequests
        const myRequestIndex = state.myRequests.findIndex(r => r.id === action.payload.id);
        if (myRequestIndex !== -1) {
          state.myRequests[myRequestIndex] = action.payload;
        }
        // Update in myProductRequests
        const productRequestIndex = state.myProductRequests.findIndex(r => r.id === action.payload.id);
        if (productRequestIndex !== -1) {
          state.myProductRequests[productRequestIndex] = action.payload;
        }
        // Update current request
        if (state.currentRequest?.id === action.payload.id) {
          state.currentRequest = action.payload;
        }
        state.error = null;
      })
      .addCase(updateRentalRequest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Delete Rental Request
    builder
      .addCase(deleteRentalRequest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteRentalRequest.fulfilled, (state, action: PayloadAction<string>) => {
        state.isLoading = false;
        state.myRequests = state.myRequests.filter(r => r.id !== action.payload);
        state.myProductRequests = state.myProductRequests.filter(r => r.id !== action.payload);
        if (state.currentRequest?.id === action.payload) {
          state.currentRequest = null;
        }
        state.error = null;
      })
      .addCase(deleteRentalRequest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearCurrentRequest, setCurrentRequest } = rentalRequestsSlice.actions;
export default rentalRequestsSlice.reducer;
