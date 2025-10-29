import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import api from '@/lib/api';

export type SupplyType = 'transport' | 'hotel' | 'activity';
export type SourceType = 'self' | 'api' | 'marketplace';
export type SupplyConfigStatus = 'active' | 'inactive' | 'suspended';
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiConfig {
  method: HttpMethod;
  url: string;
  headers?: Record<string, string>;
  queryParams?: Record<string, any>;
  body?: Record<string, any>;
  timeout?: number;
}

export interface SupplyConfig {
  id: string;
  companyId: string;
  supplyType: SupplyType;
  sourceType: SourceType;
  apiProvider: string | null;
  apiCredentials: Record<string, any> | null;
  apiEndpoint: string | null;
  apiConfig: ApiConfig | null;
  selfIsMarketplaceEnabled: boolean;
  selfMarketplaceCommissionPercent: number | null;
  selfMarketplaceMarkupPercent: number | null;
  marketplaceMarkupPercent: number | null;
  marketplaceSettings: Record<string, any> | null;
  status: SupplyConfigStatus;
  settings: Record<string, any> | null;
  createdAt: string;
  createdBy: string | null;
  updatedAt: string;
  updatedBy: string | null;
}

interface SupplyConfigState {
  supplyConfigs: SupplyConfig[];
  currentSupplyConfig: SupplyConfig | null;
  loading: boolean;
  error: string | null;
}

const initialState: SupplyConfigState = {
  supplyConfigs: [],
  currentSupplyConfig: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchSupplyConfigsByCompany = createAsyncThunk(
  'supplyConfig/fetchByCompany',
  async (companyId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/supply-configs/company/${companyId}`);
      return response.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch supply configs');
    }
  },
);

export const fetchActiveSupplyConfigsByCompany = createAsyncThunk(
  'supplyConfig/fetchActiveByCompany',
  async (companyId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/supply-configs/company/${companyId}/active`);
      return response.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch active supply configs');
    }
  },
);

export const fetchSupplyConfigById = createAsyncThunk(
  'supplyConfig/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/supply-configs/${id}`);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch supply config');
    }
  },
);

export const createSupplyConfig = createAsyncThunk(
  'supplyConfig/create',
  async (supplyConfigData: Partial<SupplyConfig>, { rejectWithValue }) => {
    try {
      const response = await api.post('/supply-configs', supplyConfigData);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create supply config');
    }
  },
);

export const updateSupplyConfig = createAsyncThunk(
  'supplyConfig/update',
  async ({ id, data }: { id: string; data: Partial<SupplyConfig> }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/supply-configs/${id}`, data);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update supply config');
    }
  },
);

export const deleteSupplyConfig = createAsyncThunk(
  'supplyConfig/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/supply-configs/${id}`);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete supply config');
    }
  },
);

const supplyConfigSlice = createSlice({
  name: 'supplyConfig',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentSupplyConfig: (state) => {
      state.currentSupplyConfig = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSupplyConfigsByCompany.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSupplyConfigsByCompany.fulfilled, (state, action) => {
        state.loading = false;
        const responseData = action.payload?.data;
        state.supplyConfigs = Array.isArray(responseData) ? responseData : [];
      })
      .addCase(fetchSupplyConfigsByCompany.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchActiveSupplyConfigsByCompany.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchActiveSupplyConfigsByCompany.fulfilled, (state, action) => {
        state.loading = false;
        const responseData = action.payload?.data;
        state.supplyConfigs = Array.isArray(responseData) ? responseData : [];
      })
      .addCase(fetchActiveSupplyConfigsByCompany.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchSupplyConfigById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSupplyConfigById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentSupplyConfig = action.payload;
      })
      .addCase(fetchSupplyConfigById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createSupplyConfig.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSupplyConfig.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.id) {
          state.supplyConfigs.unshift(action.payload);
        }
      })
      .addCase(createSupplyConfig.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateSupplyConfig.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSupplyConfig.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.supplyConfigs.findIndex(s => s.id === action.payload.id);
        if (index !== -1) {
          state.supplyConfigs[index] = action.payload;
        }
        if (state.currentSupplyConfig?.id === action.payload.id) {
          state.currentSupplyConfig = action.payload;
        }
      })
      .addCase(updateSupplyConfig.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteSupplyConfig.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteSupplyConfig.fulfilled, (state, action) => {
        state.loading = false;
        state.supplyConfigs = state.supplyConfigs.filter(s => s.id !== action.payload.id);
      })
      .addCase(deleteSupplyConfig.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearCurrentSupplyConfig } = supplyConfigSlice.actions;
export const selectSupplyConfig = (state: RootState) => state.supplyConfig;
export default supplyConfigSlice.reducer;
