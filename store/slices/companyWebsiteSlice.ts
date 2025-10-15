import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { RootState } from "../store";
import api from "@/lib/api";

export interface CompanyWebsite {
  id: string;
  companyId: string;
  url: string;
  title?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface CompanyWebsiteState {
  websites: CompanyWebsite[];
  loading: boolean;
  error: string | null;
}

const initialState: CompanyWebsiteState = {
  websites: [],
  loading: false,
  error: null,
};

export const fetchCompanyWebsites = createAsyncThunk(
  "companyWebsite/fetchAll",
  async (companyId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/companies/${companyId}/website`);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch websites"
      );
    }
  }
);

export const createCompanyWebsite = createAsyncThunk(
  "companyWebsite/create",
  async (
    {
      companyId,
      data,
    }: { companyId: string; data: { url: string; title?: string } },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post(`/companies/${companyId}/website`, data);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create website"
      );
    }
  }
);

export const updateCompanyWebsite = createAsyncThunk(
  "companyWebsite/update",
  async (
    {
      companyId,
      id,
      data,
    }: {
      companyId: string;
      id: string;
      data: { url?: string; title?: string };
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.put(
        `/companies/${companyId}/website/${id}`,
        data
      );
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update website"
      );
    }
  }
);

export const deleteCompanyWebsite = createAsyncThunk(
  "companyWebsite/delete",
  async (
    { companyId, id }: { companyId: string; id: string },
    { rejectWithValue }
  ) => {
    try {
      await api.delete(`/companies/${companyId}/website/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete website"
      );
    }
  }
);

const companyWebsiteSlice = createSlice({
  name: "companyWebsite",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCompanyWebsites.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCompanyWebsites.fulfilled, (state, action) => {
        state.loading = false;
        state.websites = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchCompanyWebsites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.websites = [];
      })
      .addCase(createCompanyWebsite.fulfilled, (state, action) => {
        state.websites.push(action.payload);
      })
      .addCase(updateCompanyWebsite.fulfilled, (state, action) => {
        const index = state.websites.findIndex(
          (w) => w.id === action.payload.id
        );
        if (index !== -1) {
          state.websites[index] = action.payload;
        }
      })
      .addCase(deleteCompanyWebsite.fulfilled, (state, action) => {
        state.websites = state.websites.filter((w) => w.id !== action.payload);
      });
  },
});

export const { clearError } = companyWebsiteSlice.actions;
export const selectCompanyWebsite = (state: RootState) => state.companyWebsite;
export default companyWebsiteSlice.reducer;
