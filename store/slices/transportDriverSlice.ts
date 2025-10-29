import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import api from '@/lib/api';

export type LicenseType = 'light_vehicle' | 'heavy_vehicle';
export type EmploymentStatus = 'active' | 'on_leave' | 'terminated';

export interface TransportDriver {
  id: string;
  companyId: string;
  fullName: string;
  phoneCountryCode: string;
  phone: string;
  alternatePhone: string | null;
  email: string | null;
  photoUrl: string | null;
  licenseNumber: string;
  licenseType: LicenseType | null;
  licenseIssueDate: string | null;
  licenseExpiryDate: string | null;
  licenseImageUrl: string | null;
  baseCityId: number | null;
  languagesSpoken: string[] | null;
  experienceYears: number | null;
  dateOfBirth: string | null;
  address: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  rating: number;
  totalTripsCompleted: number;
  totalDistanceCoveredKm: number;
  employmentStatus: EmploymentStatus;
  statusNotes: string | null;
  createdAt: string;
  createdBy: string | null;
  updatedAt: string;
  updatedBy: string | null;
}

interface TransportDriverState {
  drivers: TransportDriver[];
  currentDriver: TransportDriver | null;
  loading: boolean;
  error: string | null;
}

const initialState: TransportDriverState = {
  drivers: [],
  currentDriver: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchDriversByCompany = createAsyncThunk(
  'transportDriver/fetchByCompany',
  async (companyId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/supply-transport-drivers/company/${companyId}`);
      return response.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch drivers');
    }
  },
);

export const fetchDriverById = createAsyncThunk(
  'transportDriver/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/supply-transport-drivers/${id}`);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch driver');
    }
  },
);

export const createDriver = createAsyncThunk(
  'transportDriver/create',
  async (driverData: Partial<TransportDriver>, { rejectWithValue }) => {
    try {
      const response = await api.post('/supply-transport-drivers', driverData);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create driver');
    }
  },
);

export const updateDriver = createAsyncThunk(
  'transportDriver/update',
  async ({ id, data }: { id: string; data: Partial<TransportDriver> }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/supply-transport-drivers/${id}`, data);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update driver');
    }
  },
);

export const updateDriverStatus = createAsyncThunk(
  'transportDriver/updateStatus',
  async ({ id, employmentStatus, statusNotes }: { id: string; employmentStatus: EmploymentStatus; statusNotes?: string }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/supply-transport-drivers/${id}/employment-status`, {
        employmentStatus,
        statusNotes,
      });
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update driver status');
    }
  },
);

export const deleteDriver = createAsyncThunk(
  'transportDriver/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/supply-transport-drivers/${id}`);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete driver');
    }
  },
);

const transportDriverSlice = createSlice({
  name: 'transportDriver',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentDriver: (state) => {
      state.currentDriver = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDriversByCompany.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDriversByCompany.fulfilled, (state, action) => {
        state.loading = false;
        const responseData = action.payload?.data;
        state.drivers = Array.isArray(responseData) ? responseData : [];
      })
      .addCase(fetchDriversByCompany.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchDriverById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDriverById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentDriver = action.payload;
      })
      .addCase(fetchDriverById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createDriver.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createDriver.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.id) {
          state.drivers.unshift(action.payload);
        }
      })
      .addCase(createDriver.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateDriver.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateDriver.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.drivers.findIndex(d => d.id === action.payload.id);
        if (index !== -1) {
          state.drivers[index] = action.payload;
        }
        if (state.currentDriver?.id === action.payload.id) {
          state.currentDriver = action.payload;
        }
      })
      .addCase(updateDriver.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateDriverStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateDriverStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.drivers.findIndex(d => d.id === action.payload.id);
        if (index !== -1) {
          state.drivers[index] = action.payload;
        }
        if (state.currentDriver?.id === action.payload.id) {
          state.currentDriver = action.payload;
        }
      })
      .addCase(updateDriverStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteDriver.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteDriver.fulfilled, (state, action) => {
        state.loading = false;
        state.drivers = state.drivers.filter(d => d.id !== action.payload.id);
      })
      .addCase(deleteDriver.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearCurrentDriver } = transportDriverSlice.actions;
export const selectTransportDriver = (state: RootState) => state.transportDriver;
export default transportDriverSlice.reducer;
