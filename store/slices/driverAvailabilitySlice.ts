import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import api from '@/lib/api';
import type { TransportDriver } from './transportDriverSlice';
import type { TransportVehicle } from './transportVehicleSlice';

export type DriverAvailabilityStatus = 'available' | 'assigned' | 'on_leave';
export type LeaveType = 'casual_leave' | 'sick_leave';

export interface DriverAvailability {
  id: string;
  companyId: string;
  driverId: string;
  driver?: TransportDriver;
  date: string;
  fromTime: string | null;
  toTime: string | null;
  status: DriverAvailabilityStatus;
  bookingId: string | null;
  assignedVehicleId: string | null;
  assignedVehicle?: TransportVehicle | null;
  leaveType: LeaveType | null;
  leaveReason: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

interface DriverAvailabilityState {
  availabilityList: DriverAvailability[];
  currentAvailability: DriverAvailability | null;
  loading: boolean;
  error: string | null;
}

const initialState: DriverAvailabilityState = {
  availabilityList: [],
  currentAvailability: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchAvailabilityByDriver = createAsyncThunk(
  'driverAvailability/fetchByDriver',
  async (driverId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/driver-availability-calendar/driver/${driverId}`);
      return response.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch driver availability');
    }
  },
);

export const fetchAvailabilityByDateRange = createAsyncThunk(
  'driverAvailability/fetchByDateRange',
  async ({ driverId, startDate, endDate }: { driverId: string; startDate: string; endDate: string }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/driver-availability-calendar/driver/${driverId}/date-range`, {
        params: { startDate, endDate },
      });
      return response.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch driver availability');
    }
  },
);

export const fetchAvailabilityById = createAsyncThunk(
  'driverAvailability/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/driver-availability-calendar/${id}`);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch driver availability');
    }
  },
);

export const createDriverAvailability = createAsyncThunk(
  'driverAvailability/create',
  async (data: Partial<DriverAvailability>, { rejectWithValue }) => {
    try {
      const response = await api.post('/driver-availability-calendar', data);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create driver availability');
    }
  },
);

export const updateDriverAvailability = createAsyncThunk(
  'driverAvailability/update',
  async ({ id, data }: { id: string; data: Partial<DriverAvailability> }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/driver-availability-calendar/${id}`, data);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update driver availability');
    }
  },
);

export const updateDriverAvailabilityStatus = createAsyncThunk(
  'driverAvailability/updateStatus',
  async (
    { id, status, bookingId, assignedVehicleId, leaveType, leaveReason, notes }:
    { id: string; status: DriverAvailabilityStatus; bookingId?: string; assignedVehicleId?: string; leaveType?: LeaveType; leaveReason?: string; notes?: string },
    { rejectWithValue },
  ) => {
    try {
      const response = await api.patch(`/driver-availability-calendar/${id}/status`, {
        status,
        bookingId,
        assignedVehicleId,
        leaveType,
        leaveReason,
        notes,
      });
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update driver availability status');
    }
  },
);

export const deleteDriverAvailability = createAsyncThunk(
  'driverAvailability/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/driver-availability-calendar/${id}`);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete driver availability');
    }
  },
);

const driverAvailabilitySlice = createSlice({
  name: 'driverAvailability',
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
      .addCase(fetchAvailabilityByDriver.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAvailabilityByDriver.fulfilled, (state, action) => {
        state.loading = false;
        const responseData = action.payload?.data;
        state.availabilityList = Array.isArray(responseData) ? responseData : [];
      })
      .addCase(fetchAvailabilityByDriver.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchAvailabilityByDateRange.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAvailabilityByDateRange.fulfilled, (state, action) => {
        state.loading = false;
        const responseData = action.payload?.data;
        state.availabilityList = Array.isArray(responseData) ? responseData : [];
      })
      .addCase(fetchAvailabilityByDateRange.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchAvailabilityById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAvailabilityById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentAvailability = action.payload;
      })
      .addCase(fetchAvailabilityById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createDriverAvailability.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createDriverAvailability.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.id) {
          state.availabilityList.unshift(action.payload);
        }
      })
      .addCase(createDriverAvailability.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateDriverAvailability.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateDriverAvailability.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.availabilityList.findIndex(a => a.id === action.payload.id);
        if (index !== -1) {
          state.availabilityList[index] = action.payload;
        }
        if (state.currentAvailability?.id === action.payload.id) {
          state.currentAvailability = action.payload;
        }
      })
      .addCase(updateDriverAvailability.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateDriverAvailabilityStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateDriverAvailabilityStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.availabilityList.findIndex(a => a.id === action.payload.id);
        if (index !== -1) {
          state.availabilityList[index] = action.payload;
        }
        if (state.currentAvailability?.id === action.payload.id) {
          state.currentAvailability = action.payload;
        }
      })
      .addCase(updateDriverAvailabilityStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteDriverAvailability.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteDriverAvailability.fulfilled, (state, action) => {
        state.loading = false;
        state.availabilityList = state.availabilityList.filter(a => a.id !== action.payload.id);
      })
      .addCase(deleteDriverAvailability.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearCurrentAvailability } = driverAvailabilitySlice.actions;
export const selectDriverAvailability = (state: RootState) => state.driverAvailability;
export default driverAvailabilitySlice.reducer;
