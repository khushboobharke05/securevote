import axiosInstance from "@/api/axiosInstance";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Thunk to fetch user by ID
export const fetchUserProfile = createAsyncThunk(
  "user/fetchUserProfile",
  async (id, { rejectWithValue }) => {
    try {
      // Interceptor handles the token automatically
      const response = await axiosInstance.get(`/users/${id}`);
      console.log("Fetched User Profile:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error fetching user profile:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.message || "Failed to retrieve user record"
      );
    }
  }
);

const initialState = {
  isLoading: false,
  user: null,
  error: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    clearUserDetails: (state) => {
      state.user = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearUserDetails } = userSlice.actions;
export default userSlice.reducer;