import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import api from '@/lib/api';
import type { VehicleType } from './vehicleTypeSlice';
import type { TransportVehicle } from './transportVehicleSlice';

export type PricingType = 'package' | 'rental' | 'per_km' | 'per_hour' | 'per_day' | 'per_seat';
export type RouteType = 'local' | 'outstation' | 'airport';

export interface TransportPricing {
  id: string;
  companyId: string;
  vehicleTypeId: string;
  vehicleType?: VehicleType;
  vehicleId: string | null;
  vehicle?: TransportVehicle | null;
  pricingType: PricingType;
  pricingName: string | null;
  fromCityId: number | null;
  toCityId: number | null;
  routeType: RouteType | null;
  basePrice: number;
  currency: string;
  perKmRate: number | null;
  perHourRate: number | null;
  perDayRate: number | null;
  perSeatRate: number | null;
  packageDays: number | null;
  packageKmIncluded: number | null;
  extraKmRate: number | null;
  extraHourRate: number | null;
  extraDayRate: number | null;
  driverAllowancePerDay: number;
  driverNightCharges: number | null;
  minKm: number | null;
  minHours: number | null;
  minDays: number | null;
  roundTripDiscountPercent: number | null;
  minKmDay: number | null;
  baseCityId: number | null;
  tollChargesIncluded: boolean;
  parkingChargesIncluded: boolean;
  permitChargesIncluded: boolean;
  statePermitCharges: Record<string, any> | null;
  hillStationCharges: Record<string, any> | null;
  gstVatApplicable: boolean;
  gstVatPercent: number;
  otherTaxes: Record<string, any> | null;
  validFrom: string | null;
  validTo: string | null;
  inclusions: string[] | null;
  exclusions: string[] | null;
  termsAndConditions: string | null;
  cancellationPolicy: string | null;
  isActive: boolean;
  priority: number;
  createdAt: string;
  createdBy: string | null;
  updatedAt: string;
  updatedBy: string | null;
}

interface TransportPricingState {
  pricingList: TransportPricing[];
  currentPricing: TransportPricing | null;
  loading: boolean;
  error: string | null;
}

const initialState: TransportPricingState = {
  pricingList: [],
  currentPricing: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchPricingByCompany = createAsyncThunk(
  'transportPricing/fetchByCompany',
  async (companyId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/supply-transport-pricing/company/${companyId}`);
      return response.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch pricing');
    }
  },
);

export const fetchPricingById = createAsyncThunk(
  'transportPricing/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/supply-transport-pricing/${id}`);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch pricing');
    }
  },
);

export const createPricing = createAsyncThunk(
  'transportPricing/create',
  async (pricingData: Partial<TransportPricing>, { rejectWithValue }) => {
    try {
      const response = await api.post('/supply-transport-pricing', pricingData);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create pricing');
    }
  },
);

export const updatePricing = createAsyncThunk(
  'transportPricing/update',
  async ({ id, data }: { id: string; data: Partial<TransportPricing> }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/supply-transport-pricing/${id}`, data);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update pricing');
    }
  },
);

export const updatePricingStatus = createAsyncThunk(
  'transportPricing/updateStatus',
  async ({ id, isActive }: { id: string; isActive: boolean }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/supply-transport-pricing/${id}/status`, {
        isActive,
      });
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update pricing status');
    }
  },
);

export const deletePricing = createAsyncThunk(
  'transportPricing/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/supply-transport-pricing/${id}`);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete pricing');
    }
  },
);

const transportPricingSlice = createSlice({
  name: 'transportPricing',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentPricing: (state) => {
      state.currentPricing = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPricingByCompany.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPricingByCompany.fulfilled, (state, action) => {
        state.loading = false;
        const responseData = action.payload?.data;
        state.pricingList = Array.isArray(responseData) ? responseData : [];
      })
      .addCase(fetchPricingByCompany.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchPricingById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPricingById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentPricing = action.payload;
      })
      .addCase(fetchPricingById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createPricing.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPricing.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.id) {
          state.pricingList.unshift(action.payload);
        }
      })
      .addCase(createPricing.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updatePricing.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePricing.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.pricingList.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.pricingList[index] = action.payload;
        }
        if (state.currentPricing?.id === action.payload.id) {
          state.currentPricing = action.payload;
        }
      })
      .addCase(updatePricing.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updatePricingStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePricingStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.pricingList.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.pricingList[index] = action.payload;
        }
        if (state.currentPricing?.id === action.payload.id) {
          state.currentPricing = action.payload;
        }
      })
      .addCase(updatePricingStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deletePricing.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deletePricing.fulfilled, (state, action) => {
        state.loading = false;
        state.pricingList = state.pricingList.filter(p => p.id !== action.payload.id);
      })
      .addCase(deletePricing.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearCurrentPricing } = transportPricingSlice.actions;
export const selectTransportPricing = (state: RootState) => state.transportPricing;
export default transportPricingSlice.reducer;
