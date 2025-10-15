import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { RootState } from "../store";
import api from "@/lib/api";

export interface CompanyDocument {
  id: string;
  companyId: string;
  name: string;
  url: string;
  key?: string | null;
  originalName?: string | null;
  mimeType?: string | null;
  size?: number | null;
  verified: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
  deletedBy?: string | null;
  signedUrl?: string | null;
}

interface CompanyDocumentState {
  documents: CompanyDocument[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const initialState: CompanyDocumentState = {
  documents: [],
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
};

export const fetchCompanyDocuments = createAsyncThunk(
  "companyDocument/fetchAll",
  async (
    {
      companyId,
      page = 1,
      limit = 20,
    }: { companyId: string; page?: number; limit?: number },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.get(`/companies/${companyId}/documents`, {
        params: { page, limit, order: "desc" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch documents"
      );
    }
  }
);

export const uploadCompanyDocument = createAsyncThunk(
  "companyDocument/upload",
  async (
    { companyId, formData }: { companyId: string; formData: FormData },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post(
        `/companies/${companyId}/documents`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to upload document"
      );
    }
  }
);

export const updateCompanyDocument = createAsyncThunk(
  "companyDocument/update",
  async (
    {
      companyId,
      id,
      data,
    }: { companyId: string; id: string; data: { name?: string; url?: string } },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.put(
        `/companies/${companyId}/documents/${id}`,
        data
      );
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update document"
      );
    }
  }
);

export const deleteCompanyDocument = createAsyncThunk(
  "companyDocument/delete",
  async (
    { companyId, id }: { companyId: string; id: string },
    { rejectWithValue }
  ) => {
    try {
      await api.delete(`/companies/${companyId}/documents/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete document"
      );
    }
  }
);

export const verifyCompanyDocument = createAsyncThunk(
  "companyDocument/verify",
  async (
    { companyId, id }: { companyId: string; id: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post(
        `/companies/${companyId}/documents/${id}/verify`
      );
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to verify document"
      );
    }
  }
);

const companyDocumentSlice = createSlice({
  name: "companyDocument",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCompanyDocuments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCompanyDocuments.fulfilled, (state, action) => {
        state.loading = false;
        const responseData = action.payload?.data;
        // The documents are in responseData.items, not responseData directly
        state.documents = Array.isArray(responseData?.items)
          ? responseData.items
          : [];
        state.pagination = {
          page: responseData?.page || 1,
          limit: responseData?.limit || 20,
          total: responseData?.total || 0,
          totalPages: Math.ceil(
            (responseData?.total || 0) / (responseData?.limit || 20)
          ),
        };
      })
      .addCase(fetchCompanyDocuments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.documents = [];
      })
      .addCase(uploadCompanyDocument.fulfilled, (state, action) => {
        state.documents.unshift(action.payload);
      })
      .addCase(updateCompanyDocument.fulfilled, (state, action) => {
        const index = state.documents.findIndex(
          (d) => d.id === action.payload.id
        );
        if (index !== -1) {
          state.documents[index] = action.payload;
        }
      })
      .addCase(deleteCompanyDocument.fulfilled, (state, action) => {
        state.documents = state.documents.filter(
          (d) => d.id !== action.payload
        );
      })
      .addCase(verifyCompanyDocument.fulfilled, (state, action) => {
        const index = state.documents.findIndex(
          (d) => d.id === action.payload.id
        );
        if (index !== -1) {
          state.documents[index] = action.payload;
        }
      });
  },
});

export const { clearError } = companyDocumentSlice.actions;
export const selectCompanyDocument = (state: RootState) =>
  state.companyDocument;
export default companyDocumentSlice.reducer;
