import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import api from '@/lib/api';
import type { Company } from './companySlice';

interface BrandState {
  brands: Company[];
  currentBrand: Company | null;
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const initialState: BrandState = {
  brands: [],
  currentBrand: null,
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
};

export const fetchBrands = createAsyncThunk(
  'brand/fetchBrands',
  async ({ companyId, page = 1, limit = 20 }: { companyId: string; page?: number; limit?: number }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/companies/${companyId}/brands`, {
        params: { page, limit, order: 'desc' },
      });
      return response.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch brands');
    }
  },
);

export const fetchBrandById = createAsyncThunk(
  'brand/fetchBrandById',
  async ({ companyId, brandId }: { companyId: string; brandId: string }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/companies/${companyId}/brands/${brandId}`);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch brand');
    }
  },
);

export const createBrand = createAsyncThunk(
  'brand/createBrand',
  async ({ companyId, data }: { companyId: string; data: Partial<Company> }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/companies/${companyId}/brands`, data);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create brand');
    }
  },
);

export const updateBrand = createAsyncThunk(
  'brand/updateBrand',
  async ({ companyId, brandId, data }: { companyId: string; brandId: string; data: Partial<Company> }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/companies/${companyId}/brands/${brandId}`, data);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update brand');
    }
  },
);

export const deleteBrand = createAsyncThunk(
  'brand/deleteBrand',
  async ({ companyId, brandId }: { companyId: string; brandId: string }, { rejectWithValue }) => {
    try {
      await api.delete(`/companies/${companyId}/brands/${brandId}`);
      return brandId;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete brand');
    }
  },
);

const brandSlice = createSlice({
  name: 'brand',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBrands.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBrands.fulfilled, (state, action) => {
        state.loading = false;
        // Handle both response formats: {data: {items: []}} and {data: []}
        const responseData = action.payload?.data;
        if (Array.isArray(responseData)) {
          state.brands = responseData;
        } else if (Array.isArray(responseData?.items)) {
          state.brands = responseData.items;
        } else {
          state.brands = [];
        }

        // Handle pagination from either location
        const paginationData = action.payload?.pagination || action.payload?.meta;
        state.pagination = {
          page: paginationData?.page || 1,
          limit: paginationData?.limit || 20,
          total: paginationData?.total || 0,
          totalPages: paginationData?.totalPages || Math.ceil((paginationData?.total || 0) / (paginationData?.limit || 20)),
        };
      })
      .addCase(fetchBrands.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.brands = [];
      })
      .addCase(fetchBrandById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBrandById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBrand = action.payload;
      })
      .addCase(fetchBrandById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createBrand.fulfilled, (state, action) => {
        state.brands.unshift(action.payload);
      })
      .addCase(updateBrand.fulfilled, (state, action) => {
        const index = state.brands.findIndex(b => b.id === action.payload.id);
        if (index !== -1) {
          state.brands[index] = action.payload;
        }
      })
      .addCase(deleteBrand.fulfilled, (state, action) => {
        state.brands = state.brands.filter(b => b.id !== action.payload);
      });
  },
});

export const { clearError } = brandSlice.actions;
export const selectBrand = (state: RootState) => state.brand;
export default brandSlice.reducer;
