import axiosInstance from "@/api/axiosInstance";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Thunk to fetch user by ID
export const fetchUserProfile = createAsyncThunk(
  "admin/fetchUserProfile",
  async (id, { rejectWithValue }) => {
    try {
      // Interceptor handles the token automatically
      const response = await axiosInstance.get(`/admin/${id}`);
      console.log("Fetched User Profile:", response);
      return response.data;
    } catch (error) {
      console.error("Error fetching user profile:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.message || "Failed to retrieve user record"
      );
    }
  }
);

export const createElection = createAsyncThunk(
  "admin/createElection",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/admin/createElection", formData);
      console.log("Response Data: ", response.data);
      return response.data;
    } catch (error) {
      console.log(error.response);
      return rejectWithValue(
        error.response?.data?.message || "Failed to schedule election"
      );
    }
  }
);

export const updateElection = createAsyncThunk(
  "admin/updateElection",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(`/admin/updateElection/${id}`, formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to update election");
    }
  }
);

export const promoteToAdmin = createAsyncThunk(
  "admin/promoteToAdmin",
  async (userId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.put(`/admin/promoteUser/${userId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Promotion failed");
    }
  }
);

// Part 2: Search any identity (Voter or Admin) by email
export const searchAnyUserByEmail = createAsyncThunk(
  "admin/searchAnyUserByEmail",
  async (email, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/admin/searchVoter?email=${email}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Identity not found in registry");
    }
  }
);

export const declareElectionResults = createAsyncThunk(
  "admin/declareResults",
  async (electionId, { rejectWithValue }) => {
    try {
      // Points to your @PostMapping("/declareResult/{electionId}")
      const response = await axiosInstance.post(`/admin/declareResult/${electionId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to declare results");
    }
  }
);

const initialState = {
  isLoading: false,
  user: null,
  searchedRegistryUser: null,
  error: null,
  currentElection: null,
};

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    clearUserDetails: (state) => {
      state.user = null;
      state.error = null;
    },
    clearRegistrySearch: (state) => {
      state.searchedRegistryUser = null;
      state.error = null;
    },
    clearElectionState: (state) => {
      state.currentElection = null;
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
      })
      .addCase(createElection.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createElection.fulfilled, (state, action) => {
        state.isLoading = false;
        // Assuming your UI shows the "current" election
        state.currentElection = action.payload; 
        state.error = null;
      })
      .addCase(createElection.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(updateElection.pending, (state) => { state.isLoading = true; })
      .addCase(updateElection.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentElection = action.payload;
        state.error = null;
      })
      .addCase(updateElection.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(promoteToAdmin.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(promoteToAdmin.fulfilled, (state) => { state.isLoading = false; })
      .addCase(promoteToAdmin.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })

      // New: searchAnyUserByEmail (Part 2)
      .addCase(searchAnyUserByEmail.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(searchAnyUserByEmail.fulfilled, (state, action) => { state.isLoading = false; state.searchedRegistryUser = action.payload; })
      .addCase(searchAnyUserByEmail.rejected, (state, action) => { state.isLoading = false; state.searchedRegistryUser = null; state.error = action.payload; })
      .addCase(declareElectionResults.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(declareElectionResults.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(declareElectionResults.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearUserDetails, clearElectionState, clearRegistrySearch } = adminSlice.actions;
export default adminSlice.reducer;