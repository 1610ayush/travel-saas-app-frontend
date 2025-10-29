import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import api from '@/lib/api';

export type VehicleCategory = 'sedan' | 'suv' | 'muv' | 'luxury';
export type Transmission = 'manual' | 'automatic' | 'amt';
export type FuelType = 'petrol' | 'diesel' | 'electric';
export type AcType = 'ac' | 'non_ac';

export interface VehicleType {
  id: string;
  category: VehicleCategory;
  subcategory: string | null;
  make: string | null;
  model: string | null;
  variant: string | null;
  seatingCapacity: number;
  luggageCapacityLarge: number | null;
  luggageCapacityMedium: number | null;
  luggageCapacitySmall: number | null;
  transmission: Transmission | null;
  fuelType: FuelType | null;
  acType: AcType;
  standardAmenities: string[] | null;
  referenceImageUrl: string | null;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface VehicleTypeState {
  vehicleTypes: VehicleType[];
  currentVehicleType: VehicleType | null;
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  } | null;
}

const initialState: VehicleTypeState = {
  vehicleTypes: [],
  currentVehicleType: null,
  loading: false,
  error: null,
  pagination: null,
};

// Async thunks
export const fetchVehicleTypes = createAsyncThunk(
  'vehicleType/fetchVehicleTypes',
  async ({ page = 1, limit = 20, category }: { page?: number; limit?: number; category?: VehicleCategory }, { rejectWithValue }) => {
    try {
      const params: any = { page, limit };
      if (category) params.category = category;
      const response = await api.get('/vehicle-types', { params });
      return response.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch vehicle types');
    }
  },
);

export const fetchActiveVehicleTypes = createAsyncThunk(
  'vehicleType/fetchActiveVehicleTypes',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/vehicle-types/active');
      return response.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch active vehicle types');
    }
  },
);

export const fetchVehicleTypeById = createAsyncThunk(
  'vehicleType/fetchVehicleTypeById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/vehicle-types/${id}`);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch vehicle type');
    }
  },
);

export const createVehicleType = createAsyncThunk(
  'vehicleType/createVehicleType',
  async (vehicleTypeData: Partial<VehicleType>, { rejectWithValue }) => {
    try {
      const response = await api.post('/vehicle-types', vehicleTypeData);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create vehicle type');
    }
  },
);

export const updateVehicleType = createAsyncThunk(
  'vehicleType/updateVehicleType',
  async ({ id, data }: { id: string; data: Partial<VehicleType> }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/vehicle-types/${id}`, data);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update vehicle type');
    }
  },
);

export const deleteVehicleType = createAsyncThunk(
  'vehicleType/deleteVehicleType',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/vehicle-types/${id}`);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete vehicle type');
    }
  },
);

const vehicleTypeSlice = createSlice({
  name: 'vehicleType',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVehicleTypes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVehicleTypes.fulfilled, (state, action) => {
        state.loading = false;
        const responseData = action.payload?.data;
        if (Array.isArray(responseData)) {
          state.vehicleTypes = responseData;
        } else if (Array.isArray(responseData?.items)) {
          state.vehicleTypes = responseData.items;
        } else {
          state.vehicleTypes = [];
        }
        const paginationData = action.payload?.pagination || action.payload?.meta;
        state.pagination = {
          page: paginationData?.page || 1,
          limit: paginationData?.limit || 20,
          total: paginationData?.total || 0,
          totalPages: paginationData?.totalPages || Math.ceil((paginationData?.total || 0) / (paginationData?.limit || 20)),
        };
      })
      .addCase(fetchVehicleTypes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchActiveVehicleTypes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchActiveVehicleTypes.fulfilled, (state, action) => {
        state.loading = false;
        const responseData = action.payload?.data;
        state.vehicleTypes = Array.isArray(responseData) ? responseData : [];
      })
      .addCase(fetchActiveVehicleTypes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchVehicleTypeById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchVehicleTypeById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentVehicleType = action.payload;
      })
      .addCase(fetchVehicleTypeById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createVehicleType.fulfilled, (state, action) => {
        if (action.payload && action.payload.id) {
          state.vehicleTypes.unshift(action.payload);
        }
      })
      .addCase(updateVehicleType.fulfilled, (state, action) => {
        const index = state.vehicleTypes.findIndex(v => v.id === action.payload.id);
        if (index !== -1) {
          state.vehicleTypes[index] = action.payload;
        }
        if (state.currentVehicleType?.id === action.payload.id) {
          state.currentVehicleType = action.payload;
        }
      })
      .addCase(deleteVehicleType.fulfilled, (state, action) => {
        state.vehicleTypes = state.vehicleTypes.filter(v => v.id !== action.payload.id);
      });
  },
});

export const { clearError } = vehicleTypeSlice.actions;
export const selectVehicleType = (state: RootState) => state.vehicleType;
export default vehicleTypeSlice.reducer;
