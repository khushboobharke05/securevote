import axiosInstance from "@/api/axiosInstance";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// 1. Thunk to fetch existing active/upcoming election (Persistence on Refresh)
export const fetchActiveElection = createAsyncThunk(
  "admin/fetchActiveElection",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/elections/activeElection");
      console.log("Active Election Sync:", response.data);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Error syncing with central registry"
      );
    }
  }
);

export const fetchAllElections = createAsyncThunk(
  "election/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/elections/allElections");
      console.log("All Elections:", response.data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to load archives");
    }
  }
);

const initialState = {
  electionList: [],
  isLoading: false,
  currentElection: null,
  error: null,
};

const electionSlice = createSlice({
  name: "election",
  initialState,
  reducers: {
    // Manually clear the election from state (Purge)
    clearElectionState: (state) => {
      state.currentElection = null;
      state.error = null;
    },
    resetElectionState: (state) => {
      state.electionList = [];
    }
  },
  extraReducers: (builder) => {
    builder
      /* --- Fetch Active Election Handlers --- */
      .addCase(fetchActiveElection.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchActiveElection.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentElection = action.payload; // Hydrates state on refresh
      })
      .addCase(fetchActiveElection.rejected, (state, action) => {
        state.isLoading = false;
        // We don't necessarily want to show an error toast if no election exists
        // as null is a valid state for "System Standby"
      })
      .addCase(fetchAllElections.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAllElections.fulfilled, (state, action) => {
        state.isLoading = false;
        state.electionList = action.payload;
      })
      .addCase(fetchAllElections.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearElectionState, resetElectionState } = electionSlice.actions;
export default electionSlice.reducer;