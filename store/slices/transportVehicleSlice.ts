import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import api from '@/lib/api';
import type { VehicleType, Transmission, FuelType, AcType } from './vehicleTypeSlice';

export type OperationalStatus = 'active' | 'maintenance' | 'breakdown';

export interface TransportVehicle {
  id: string;
  companyId: string;
  vehicleTypeId: string;
  vehicleType?: VehicleType;
  vehicleName: string | null;
  vehicleIdentificationCode: string | null;
  vehicleRegistrationNumber: string | null;
  make: string | null;
  model: string | null;
  variant: string | null;
  seatingCapacity: number | null;
  luggageCapacityLarge: number | null;
  luggageCapacityMedium: number | null;
  luggageCapacitySmall: number | null;
  transmission: Transmission | null;
  fuelType: FuelType | null;
  acType: AcType;
  modelYear: number | null;
  color: string | null;
  images: string[] | null;
  additionalAmenities: string[] | null;
  baseCityId: number | null;
  currentCityId: number | null;
  insuranceExpiryDate: string | null;
  fitnessCertificateExpiry: string | null;
  lastServiceDate: string | null;
  nextServiceDueDate: string | null;
  operationalStatus: OperationalStatus;
  statusNotes: string | null;
  createdAt: string;
  createdBy: string | null;
  updatedAt: string;
  updatedBy: string | null;
}

interface TransportVehicleState {
  vehicles: TransportVehicle[];
  currentVehicle: TransportVehicle | null;
  loading: boolean;
  error: string | null;
}

const initialState: TransportVehicleState = {
  vehicles: [],
  currentVehicle: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchVehiclesByCompany = createAsyncThunk(
  'transportVehicle/fetchByCompany',
  async (companyId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/supply-transport-vehicles/company/${companyId}`);
      return response.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch transport vehicles');
    }
  },
);

export const fetchVehicleById = createAsyncThunk(
  'transportVehicle/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/supply-transport-vehicles/${id}`);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch transport vehicle');
    }
  },
);

export const createVehicle = createAsyncThunk(
  'transportVehicle/create',
  async (vehicleData: Partial<TransportVehicle>, { rejectWithValue }) => {
    try {
      const response = await api.post('/supply-transport-vehicles', vehicleData);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create transport vehicle');
    }
  },
);

export const updateVehicle = createAsyncThunk(
  'transportVehicle/update',
  async ({ id, data }: { id: string; data: Partial<TransportVehicle> }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/supply-transport-vehicles/${id}`, data);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update transport vehicle');
    }
  },
);

export const updateVehicleStatus = createAsyncThunk(
  'transportVehicle/updateStatus',
  async ({ id, operationalStatus, statusNotes }: { id: string; operationalStatus: OperationalStatus; statusNotes?: string }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/supply-transport-vehicles/${id}/status`, {
        operationalStatus,
        statusNotes,
      });
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update vehicle status');
    }
  },
);

export const deleteVehicle = createAsyncThunk(
  'transportVehicle/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/supply-transport-vehicles/${id}`);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete transport vehicle');
    }
  },
);

const transportVehicleSlice = createSlice({
  name: 'transportVehicle',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentVehicle: (state) => {
      state.currentVehicle = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVehiclesByCompany.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVehiclesByCompany.fulfilled, (state, action) => {
        state.loading = false;
        const responseData = action.payload?.data;
        state.vehicles = Array.isArray(responseData) ? responseData : [];
      })
      .addCase(fetchVehiclesByCompany.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchVehicleById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVehicleById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentVehicle = action.payload;
      })
      .addCase(fetchVehicleById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createVehicle.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createVehicle.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.id) {
          state.vehicles.unshift(action.payload);
        }
      })
      .addCase(createVehicle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateVehicle.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateVehicle.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.vehicles.findIndex(v => v.id === action.payload.id);
        if (index !== -1) {
          state.vehicles[index] = action.payload;
        }
        if (state.currentVehicle?.id === action.payload.id) {
          state.currentVehicle = action.payload;
        }
      })
      .addCase(updateVehicle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateVehicleStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateVehicleStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.vehicles.findIndex(v => v.id === action.payload.id);
        if (index !== -1) {
          state.vehicles[index] = action.payload;
        }
        if (state.currentVehicle?.id === action.payload.id) {
          state.currentVehicle = action.payload;
        }
      })
      .addCase(updateVehicleStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteVehicle.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteVehicle.fulfilled, (state, action) => {
        state.loading = false;
        state.vehicles = state.vehicles.filter(v => v.id !== action.payload.id);
      })
      .addCase(deleteVehicle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearCurrentVehicle } = transportVehicleSlice.actions;
export const selectTransportVehicle = (state: RootState) => state.transportVehicle;
export default transportVehicleSlice.reducer;
