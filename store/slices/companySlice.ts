import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import api from '@/lib/api';

export interface Company {
  id: string;
  companyName: string;
  companyCode: string;
  companyLegalName?: string;
  tagline?: string;
  address1?: string;
  address2?: string;
  postalCode?: string;
  mobile?: string;
  email?: string;
  landline?: string;
  websiteUrl?: string;
  logoUrl?: string;
  gstNumber?: string;
  panNumber?: string;
  establishedYear?: number;
  about?: string;
  status: string;
  isBrand: boolean;
  companyType?: string | null;
  parentCompanyId?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface CompanyState {
  companies: Company[];
  currentCompany: Company | null;
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const initialState: CompanyState = {
  companies: [],
  currentCompany: null,
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
};

export const fetchCompanies = createAsyncThunk(
  'company/fetchCompanies',
  async ({ page = 1, limit = 20 }: { page?: number; limit?: number }, { rejectWithValue }) => {
    try {
      const response = await api.get('/companies', {
        params: { page, limit, order: 'desc' },
      });
      return response.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch companies');
    }
  },
);

export const fetchCompanyById = createAsyncThunk(
  'company/fetchCompanyById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/companies/${id}`);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch company');
    }
  },
);

export const fetchSuppliers = createAsyncThunk(
  'company/fetchSuppliers',
  async (companyId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/companies/${companyId}/suppliers`);
      return response.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch suppliers');
    }
  },
);

export const createCompany = createAsyncThunk(
  'company/createCompany',
  async (companyData: Partial<Company>, { rejectWithValue }) => {
    try {
      const response = await api.post('/companies', companyData);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create company');
    }
  },
);

export const updateCompany = createAsyncThunk(
  'company/updateCompany',
  async ({ id, data }: { id: string; data: Partial<Company> }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/companies/${id}`, data);
      return response.data.data;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update company');
    }
  },
);

export const deleteCompany = createAsyncThunk(
  'company/deleteCompany',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/companies/${id}`);
      return id;
    }
    catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete company');
    }
  },
);

const companySlice = createSlice({
  name: 'company',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCompanies.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCompanies.fulfilled, (state, action) => {
        state.loading = false;
        // Handle both response formats: {data: {items: []}} and {data: []}
        const responseData = action.payload?.data;
        if (Array.isArray(responseData)) {
          state.companies = responseData;
        } else if (Array.isArray(responseData?.items)) {
          state.companies = responseData.items;
        } else {
          state.companies = [];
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
      .addCase(fetchCompanies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchCompanyById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCompanyById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentCompany = action.payload;
      })
      .addCase(fetchCompanyById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchSuppliers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSuppliers.fulfilled, (state, action) => {
        state.loading = false;
        const responseData = action.payload?.data;
        if (Array.isArray(responseData)) {
          state.companies = responseData;
        } else if (Array.isArray(responseData?.items)) {
          state.companies = responseData.items;
        } else {
          state.companies = [];
        }
        const paginationData = action.payload?.pagination || action.payload?.meta;
        state.pagination = {
          page: paginationData?.page || 1,
          limit: paginationData?.limit || 20,
          total: paginationData?.total || 0,
          totalPages: paginationData?.totalPages || Math.ceil((paginationData?.total || 0) / (paginationData?.limit || 20)),
        };
      })
      .addCase(fetchSuppliers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.companies = [];
      })
      .addCase(createCompany.fulfilled, (state, action) => {
        // Only add to state if payload is valid
        if (action.payload && action.payload.id) {
          state.companies.unshift(action.payload);
        }
      })
      .addCase(updateCompany.fulfilled, (state, action) => {
        const index = state.companies.findIndex(c => c.id === action.payload.id);
        if (index !== -1) {
          state.companies[index] = action.payload;
        }
      })
      .addCase(deleteCompany.fulfilled, (state, action) => {
        state.companies = state.companies.filter(c => c.id !== action.payload);
      });
  },
});

export const { clearError } = companySlice.actions;
export const selectCompany = (state: RootState) => state.company;
export default companySlice.reducer;
