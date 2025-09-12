import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { AddressesState, Address, CreateAddressDto, UpdateAddressDto } from '../../types/api';
import { AddressesService } from '../../services/addresses.service';

// Initial state
const initialState: AddressesState = {
  addresses: [],
  activeAddress: null,
  isLoading: false,
  error: null,
};

// Helper function to ensure addresses array is always defined
const ensureAddressesArray = (state: AddressesState): AddressesState => {
  if (!state.addresses || !Array.isArray(state.addresses)) {
    return {
      ...state,
      addresses: [],
    };
  }
  return state;
};

// Async thunks
export const getAllAddresses = createAsyncThunk(
  'addresses/getAllAddresses',
  async (_, { rejectWithValue }) => {
    try {
      console.log('getAllAddresses thunk: Starting API call...');
      const addresses = await AddressesService.getAllAddresses();
      console.log('getAllAddresses thunk: API response:', addresses);
      return addresses;
    } catch (error: any) {
      console.error('getAllAddresses thunk: Error:', error);
      return rejectWithValue(error.message || 'Failed to fetch addresses');
    }
  }
);

export const getActiveAddress = createAsyncThunk(
  'addresses/getActiveAddress',
  async (_, { rejectWithValue }) => {
    try {
      console.log('getActiveAddress: Making API call to /addresses/active');
      const address = await AddressesService.getActiveAddress();
      console.log('getActiveAddress: Received address:', address);
      return address;
    } catch (error: any) {
      console.log('getActiveAddress: Error:', error);
      return rejectWithValue(error.message || 'Failed to fetch active address');
    }
  }
);

export const getAddressById = createAsyncThunk(
  'addresses/getAddressById',
  async (id: string, { rejectWithValue }) => {
    try {
      const address = await AddressesService.getAddressById(id);
      return address;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch address');
    }
  }
);

export const createAddress = createAsyncThunk(
  'addresses/createAddress',
  async (addressData: CreateAddressDto, { rejectWithValue }) => {
    try {
      console.log('Creating address with data:', addressData);
      const address = await AddressesService.createAddress(addressData);
      console.log('Address created successfully:', address);
      return address;
    } catch (error: any) {
      console.error('Error in createAddress thunk:', error);
      return rejectWithValue(error.message || 'Failed to create address');
    }
  }
);

export const updateAddress = createAsyncThunk(
  'addresses/updateAddress',
  async ({ id, addressData }: { id: string; addressData: UpdateAddressDto }, { rejectWithValue }) => {
    try {
      const address = await AddressesService.updateAddress(id, addressData);
      return address;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update address');
    }
  }
);

export const deleteAddress = createAsyncThunk(
  'addresses/deleteAddress',
  async (id: string, { rejectWithValue }) => {
    try {
      console.log('deleteAddress thunk: Deleting address with ID:', id);
      await AddressesService.deleteAddress(id);
      console.log('deleteAddress thunk: Address deleted successfully');
      return id;
    } catch (error: any) {
      console.error('deleteAddress thunk: Error:', error);
      return rejectWithValue(error.message || 'Failed to delete address');
    }
  }
);

export const setActiveAddress = createAsyncThunk(
  'addresses/setActiveAddress',
  async (id: string, { rejectWithValue }) => {
    try {
      const address = await AddressesService.setActiveAddress(id);
      return address;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to set active address');
    }
  }
);

// Addresses slice
const addressesSlice = createSlice({
  name: 'addresses',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetAddressesState: (state) => {
      // Reset to initial state
      state.addresses = [];
      state.activeAddress = null;
      state.isLoading = false;
      state.error = null;
    },
    ensureValidState: (state) => {
      // Ensure state is always valid
      if (!state.addresses || !Array.isArray(state.addresses)) {
        state.addresses = [];
      }
      if (state.isLoading === undefined) {
        state.isLoading = false;
      }
      if (state.error === undefined) {
        state.error = null;
      }
    },
  },
  extraReducers: (builder) => {
    // Get All Addresses
    builder
      .addCase(getAllAddresses.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getAllAddresses.fulfilled, (state, action: PayloadAction<Address[]>) => {
        console.log('getAllAddresses.fulfilled: Received payload:', action.payload);
        state.isLoading = false;
        state.addresses = Array.isArray(action.payload) ? action.payload : [];
        console.log('getAllAddresses.fulfilled: Updated state.addresses:', state.addresses);
        state.error = null;
      })
      .addCase(getAllAddresses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Get Active Address
    builder
      .addCase(getActiveAddress.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getActiveAddress.fulfilled, (state, action: PayloadAction<Address | null>) => {
        console.log('getActiveAddress.fulfilled: Setting active address:', action.payload);
        state.isLoading = false;
        state.activeAddress = action.payload;
        state.error = null;
      })
      .addCase(getActiveAddress.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Get Address By ID
    builder
      .addCase(getAddressById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getAddressById.fulfilled, (state, action: PayloadAction<Address>) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(getAddressById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Create Address
    builder
      .addCase(createAddress.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createAddress.fulfilled, (state, action: PayloadAction<any>) => {
        state.isLoading = false;
        // Ensure addresses array is always defined
        const safeState = ensureAddressesArray(state);
        
        // Handle different response formats
        let addressData = action.payload;
        if (action.payload && action.payload.data) {
          addressData = action.payload.data;
        }
        
        state.addresses = [...safeState.addresses, addressData];
        state.error = null;
      })
      .addCase(createAddress.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update Address
    builder
      .addCase(updateAddress.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateAddress.fulfilled, (state, action: PayloadAction<Address>) => {
        state.isLoading = false;
        if (state.addresses) {
          const index = state.addresses.findIndex(a => a.id === action.payload.id);
          if (index !== -1) {
            state.addresses[index] = action.payload;
          }
        }
        if (state.activeAddress?.id === action.payload.id) {
          state.activeAddress = action.payload;
        }
        state.error = null;
      })
      .addCase(updateAddress.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Delete Address
    builder
      .addCase(deleteAddress.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteAddress.fulfilled, (state, action: PayloadAction<string>) => {
        console.log('deleteAddress.fulfilled: Deleting address with ID:', action.payload);
        state.isLoading = false;
        if (state.addresses) {
          const beforeCount = state.addresses.length;
          state.addresses = state.addresses.filter(a => {
            const addressId = a.id || (a as any)._id;
            return addressId !== action.payload;
          });
          console.log('deleteAddress.fulfilled: Addresses before:', beforeCount, 'after:', state.addresses.length);
        }
        if (state.activeAddress?.id === action.payload || (state.activeAddress as any)?._id === action.payload) {
          state.activeAddress = null;
        }
        state.error = null;
      })
      .addCase(deleteAddress.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Set Active Address
    builder
      .addCase(setActiveAddress.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(setActiveAddress.fulfilled, (state, action: PayloadAction<Address>) => {
        state.isLoading = false;
        // Update all addresses to set isActive to false
        if (state.addresses) {
          state.addresses = state.addresses.map(addr => ({
            ...addr,
            isActive: addr.id === action.payload.id,
          }));
        }
        state.activeAddress = action.payload;
        state.error = null;
      })
      .addCase(setActiveAddress.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, resetAddressesState, ensureValidState } = addressesSlice.actions;
export default addressesSlice.reducer;
