import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "@/api/axiosInstance";

export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async (email, { rejectWithValue }) => {
    try {
      // Backend uses @RequestParam String email
      const response = await axiosInstance.post(`/auth/forgot-password?email=${email}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to send reset link");
    }
  }
);

export const verifyResetToken = createAsyncThunk(
  "auth/verifyToken",
  async (token, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/auth/verify-reset-token/${token}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Invalid or expired token");
    }
  }
);

export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async ({ token, password }, { rejectWithValue }) => {
    try {
      // Backend uses @RequestParam String password
      const response = await axiosInstance.post(
        `/auth/reset-password/${token}?password=${password}`
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Password reset failed");
    }
  }
);

const passwordSlice = createSlice({
  name: "password",
  initialState: {
    isLoading: false,
    message: null,
    error: null,
    isTokenValid: false,
  },
  reducers: {
    clearState: (state) => {
      state.error = null;
      state.message = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // FORGOT PASSWORD CASES
      .addCase(forgotPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.isLoading = false;
        state.message = action.payload;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // VERIFY TOKEN CASES
      .addCase(verifyResetToken.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(verifyResetToken.fulfilled, (state) => {
        state.isLoading = false;
        state.isTokenValid = true;
      })
      .addCase(verifyResetToken.rejected, (state, action) => {
        state.isLoading = false;
        state.isTokenValid = false;
        state.error = action.payload;
      })
      // RESET PASSWORD CASES
      .addCase(resetPassword.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.isLoading = false;
        state.message = action.payload;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearState } = passwordSlice.actions;
export default passwordSlice.reducer;