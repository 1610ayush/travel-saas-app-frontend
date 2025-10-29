import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import api from '@/lib/api';
import type { TransportVehicle } from './transportVehicleSlice';

export type InventoryStatus = 'available' | 'booked' | 'blocked';

export interface InventoryAvailability {
  id: string;
  companyId: string;
  vehicleId: string;
  vehicle?: TransportVehicle;
  date: string;
  fromTime: string | null;
  toTime: string | null;
  status: InventoryStatus;
  bookingId: string | null;
  blockedReason: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

interface InventoryAvailabilityState {
  availabilityList: InventoryAvailability[];
  currentAvailability: InventoryAvailability | null;
  loading: boolean;
  error: string | null;
}

const initialState: InventoryAvailabilityState = {
  availabilityList: [],
  currentAvailability: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchInventoryByVehicle = createAsyncThunk(
  'inventoryAvailability/fetchByVehicle',
  async (vehicleId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/inventory-availability-calendar/vehicle/${vehicleId}`);
      return response.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch inventory availability');
    }
  },
);

export const fetchInventoryByDateRange = createAsyncThunk(
  'inventoryAvailability/fetchByDateRange',
  async ({ vehicleId, startDate, endDate }: { vehicleId: string; startDate: string; endDate: string }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/inventory-availability-calendar/vehicle/${vehicleId}/date-range`, {
        params: { startDate, endDate },
      });
      return response.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch inventory availability');
    }
  },
);

export const fetchInventoryById = createAsyncThunk(
  'inventoryAvailability/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/inventory-availability-calendar/${id}`);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch inventory availability');
    }
  },
);

export const createInventoryAvailability = createAsyncThunk(
  'inventoryAvailability/create',
  async (data: Partial<InventoryAvailability>, { rejectWithValue }) => {
    try {
      const response = await api.post('/inventory-availability-calendar', data);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create inventory availability');
    }
  },
);

export const updateInventoryAvailability = createAsyncThunk(
  'inventoryAvailability/update',
  async ({ id, data }: { id: string; data: Partial<InventoryAvailability> }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/inventory-availability-calendar/${id}`, data);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update inventory availability');
    }
  },
);

export const updateInventoryStatus = createAsyncThunk(
  'inventoryAvailability/updateStatus',
  async ({ id, status, bookingId, blockedReason, notes }: { id: string; status: InventoryStatus; bookingId?: string; blockedReason?: string; notes?: string }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/inventory-availability-calendar/${id}/status`, {
        status,
        bookingId,
        blockedReason,
        notes,
      });
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update inventory status');
    }
  },
);

export const deleteInventoryAvailability = createAsyncThunk(
  'inventoryAvailability/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/inventory-availability-calendar/${id}`);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete inventory availability');
    }
  },
);

const inventoryAvailabilitySlice = createSlice({
  name: 'inventoryAvailability',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentAvailability: (state) => {
      state.currentAvailability = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInventoryByVehicle.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInventoryByVehicle.fulfilled, (state, action) => {
        state.loading = false;
        const responseData = action.payload?.data;
        state.availabilityList = Array.isArray(responseData) ? responseData : [];
      })
      .addCase(fetchInventoryByVehicle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchInventoryByDateRange.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInventoryByDateRange.fulfilled, (state, action) => {
        state.loading = false;
        const responseData = action.payload?.data;
        state.availabilityList = Array.isArray(responseData) ? responseData : [];
      })
      .addCase(fetchInventoryByDateRange.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchInventoryById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInventoryById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentAvailability = action.payload;
      })
      .addCase(fetchInventoryById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createInventoryAvailability.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createInventoryAvailability.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.id) {
          state.availabilityList.unshift(action.payload);
        }
      })
      .addCase(createInventoryAvailability.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateInventoryAvailability.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateInventoryAvailability.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.availabilityList.findIndex(a => a.id === action.payload.id);
        if (index !== -1) {
          state.availabilityList[index] = action.payload;
        }
        if (state.currentAvailability?.id === action.payload.id) {
          state.currentAvailability = action.payload;
        }
      })
      .addCase(updateInventoryAvailability.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateInventoryStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateInventoryStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.availabilityList.findIndex(a => a.id === action.payload.id);
        if (index !== -1) {
          state.availabilityList[index] = action.payload;
        }
        if (state.currentAvailability?.id === action.payload.id) {
          state.currentAvailability = action.payload;
        }
      })
      .addCase(updateInventoryStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteInventoryAvailability.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteInventoryAvailability.fulfilled, (state, action) => {
        state.loading = false;
        state.availabilityList = state.availabilityList.filter(a => a.id !== action.payload.id);
      })
      .addCase(deleteInventoryAvailability.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearCurrentAvailability } = inventoryAvailabilitySlice.actions;
export const selectInventoryAvailability = (state: RootState) => state.inventoryAvailability;
export default inventoryAvailabilitySlice.reducer;
