import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { RootState } from "../store";
import api from "@/lib/api";
import Cookies from "js-cookie";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  mobile?: string;
  userRole: string;
  userType: string;
  companyId?: string;
  status: string;
  isSystemAdmin: boolean;
  isCompanyAdmin: boolean;
  // Verification status
  emailVerified?: boolean;
  mobileVerified?: boolean;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  forgotPasswordLoading: boolean;
  resetPasswordLoading: boolean;
  forgotPasswordSuccess: boolean;
  resetPasswordSuccess: boolean;
  // Verification states
  verificationLoading: boolean;
  verificationError: string | null;
  verificationSuccess: boolean;
  // Separate verification success states
  emailVerificationSuccess: boolean;
  mobileVerificationSuccess: boolean;
  otpRequestLoading: boolean;
  otpRequestError: string | null;
  otpRequestSuccess: boolean;
  resendLoading: boolean;
  resendError: string | null;
  resendSuccess: boolean;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  forgotPasswordLoading: false,
  resetPasswordLoading: false,
  forgotPasswordSuccess: false,
  resetPasswordSuccess: false,
  // Verification states
  verificationLoading: false,
  verificationError: null,
  verificationSuccess: false,
  // Separate verification success states
  emailVerificationSuccess: false,
  mobileVerificationSuccess: false,
  otpRequestLoading: false,
  otpRequestError: null,
  otpRequestSuccess: false,
  resendLoading: false,
  resendError: null,
  resendSuccess: false,
};

export const login = createAsyncThunk(
  "auth/login",
  async (
    { email, password }: { email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post("/auth/login", { email, password });
      const data = response.data.data;

      // Store tokens in cookies with secure settings
      if (typeof window !== "undefined") {
        Cookies.set("accessToken", data.token, {
          expires: 7, // 7 days
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
        });
        Cookies.set("refreshToken", data.refreshToken, {
          expires: 30, // 30 days
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
        });
      }

      return data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Login failed");
    }
  }
);

export const getCurrentUser = createAsyncThunk(
  "auth/getCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/users/me");
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to get user"
      );
    }
  }
);

export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await api.post("/auth/logout");

      // Clear tokens from cookies
      if (typeof window !== "undefined") {
        Cookies.remove("accessToken");
        Cookies.remove("refreshToken");
      }

      return null;
    } catch (error: any) {
      // Clear tokens even if logout fails
      if (typeof window !== "undefined") {
        Cookies.remove("accessToken");
        Cookies.remove("refreshToken");
      }
      return rejectWithValue(error.response?.data?.message || "Logout failed");
    }
  }
);

export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async ({ email }: { email: string }, { rejectWithValue }) => {
    try {
      const response = await api.post("/auth/forgot-password", { email });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to send reset code"
      );
    }
  }
);

export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async (
    {
      password,
      requestId,
      code,
    }: { password: string; requestId: string; code: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post("/auth/reset-password", {
        password,
        requestId,
        code,
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to reset password"
      );
    }
  }
);

// Request OTP for verification
export const requestOTP = createAsyncThunk(
  "auth/requestOTP",
  async (
    {
      identifier,
      channel,
      purpose,
    }: {
      identifier: string;
      channel: "email" | "sms";
      purpose: "email_verification" | "mobile_verification";
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post("/auth/otp/request", {
        identifier,
        channel,
        purpose,
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to request OTP"
      );
    }
  }
);

// Verify email with OTP
export const verifyEmail = createAsyncThunk(
  "auth/verifyEmail",
  async (
    {
      identifier,
      channel,
      requestId,
      code,
    }: {
      identifier: string;
      channel: "email";
      requestId: string;
      code: string;
    },
    { rejectWithValue }
  ) => {
    try {
      console.log("Verify email request:", {
        identifier,
        channel,
        requestId,
        code,
      });
      const response = await api.post("/auth/verify-email", {
        identifier,
        channel,
        requestId,
        code,
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to verify email"
      );
    }
  }
);

// Verify mobile with OTP
export const verifyMobile = createAsyncThunk(
  "auth/verifyMobile",
  async (
    {
      identifier,
      channel,
      requestId,
      code,
    }: {
      identifier: string;
      channel: "sms";
      requestId: string;
      code: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post("/auth/verify-mobile", {
        identifier,
        channel,
        requestId,
        code,
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to verify mobile"
      );
    }
  }
);

// Resend verification code
export const resendVerification = createAsyncThunk(
  "auth/resendVerification",
  async (
    {
      identifier,
      channel,
    }: {
      identifier: string;
      channel: "email" | "sms";
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post("/auth/resend-verification", {
        identifier,
        channel,
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to resend verification code"
      );
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearForgotPasswordState: (state) => {
      state.forgotPasswordLoading = false;
      state.forgotPasswordSuccess = false;
      state.error = null;
    },
    clearResetPasswordState: (state) => {
      state.resetPasswordLoading = false;
      state.resetPasswordSuccess = false;
      state.error = null;
    },
    clearVerificationState: (state) => {
      state.verificationLoading = false;
      state.verificationError = null;
      state.verificationSuccess = false;
      state.emailVerificationSuccess = false;
      state.mobileVerificationSuccess = false;
    },
    clearEmailVerificationState: (state) => {
      state.verificationLoading = false;
      state.verificationError = null;
      state.emailVerificationSuccess = false;
    },
    clearMobileVerificationState: (state) => {
      state.verificationLoading = false;
      state.verificationError = null;
      state.mobileVerificationSuccess = false;
    },
    clearOTPRequestState: (state) => {
      state.otpRequestLoading = false;
      state.otpRequestError = null;
      state.otpRequestSuccess = false;
    },
    clearResendState: (state) => {
      state.resendLoading = false;
      state.resendError = null;
      state.resendSuccess = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(getCurrentUser.rejected, (state) => {
        state.loading = false;
        // Don't automatically log out user on getCurrentUser failure
        // Let the API interceptor handle 401 errors
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(forgotPassword.pending, (state) => {
        state.forgotPasswordLoading = true;
        state.error = null;
        state.forgotPasswordSuccess = false;
      })
      .addCase(forgotPassword.fulfilled, (state) => {
        state.forgotPasswordLoading = false;
        state.forgotPasswordSuccess = true;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.forgotPasswordLoading = false;
        state.error = action.payload as string;
      })
      .addCase(resetPassword.pending, (state) => {
        state.resetPasswordLoading = true;
        state.error = null;
        state.resetPasswordSuccess = false;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.resetPasswordLoading = false;
        state.resetPasswordSuccess = true;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.resetPasswordLoading = false;
        state.error = action.payload as string;
      })
      // OTP Request reducers
      .addCase(requestOTP.pending, (state) => {
        state.otpRequestLoading = true;
        state.otpRequestError = null;
        state.otpRequestSuccess = false;
      })
      .addCase(requestOTP.fulfilled, (state) => {
        state.otpRequestLoading = false;
        state.otpRequestSuccess = true;
      })
      .addCase(requestOTP.rejected, (state, action) => {
        state.otpRequestLoading = false;
        state.otpRequestError = action.payload as string;
      })
      // Email verification reducers
      .addCase(verifyEmail.pending, (state) => {
        state.verificationLoading = true;
        state.verificationError = null;
        state.emailVerificationSuccess = false;
      })
      .addCase(verifyEmail.fulfilled, (state) => {
        state.verificationLoading = false;
        state.emailVerificationSuccess = true;
      })
      .addCase(verifyEmail.rejected, (state, action) => {
        state.verificationLoading = false;
        state.verificationError = action.payload as string;
      })
      // Mobile verification reducers
      .addCase(verifyMobile.pending, (state) => {
        state.verificationLoading = true;
        state.verificationError = null;
        state.mobileVerificationSuccess = false;
      })
      .addCase(verifyMobile.fulfilled, (state) => {
        state.verificationLoading = false;
        state.mobileVerificationSuccess = true;
      })
      .addCase(verifyMobile.rejected, (state, action) => {
        state.verificationLoading = false;
        state.verificationError = action.payload as string;
      })
      // Resend verification reducers
      .addCase(resendVerification.pending, (state) => {
        state.resendLoading = true;
        state.resendError = null;
        state.resendSuccess = false;
      })
      .addCase(resendVerification.fulfilled, (state) => {
        state.resendLoading = false;
        state.resendSuccess = true;
      })
      .addCase(resendVerification.rejected, (state, action) => {
        state.resendLoading = false;
        state.resendError = action.payload as string;
      });
  },
});

export const {
  clearError,
  clearForgotPasswordState,
  clearResetPasswordState,
  clearVerificationState,
  clearEmailVerificationState,
  clearMobileVerificationState,
  clearOTPRequestState,
  clearResendState,
} = authSlice.actions;
export const selectAuth = (state: RootState) => state.auth;
export default authSlice.reducer;
