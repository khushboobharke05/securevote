import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "@/api/axiosInstance";

export const submitVote = createAsyncThunk(
  "vote/submitVote",
  async (voteRequest, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/voting/castVote", voteRequest);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Voting failed");
    }
  }
);

const voteSlice = createSlice({
  name: "vote",
  initialState: { isSubmitting: false, isSuccess: false, error: null },
  reducers: {
    resetVoteState: (state) => {
      state.isSuccess = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitVote.pending, (state) => { state.isSubmitting = true; state.error = null; })
      .addCase(submitVote.fulfilled, (state) => {
        state.isSubmitting = false;
        state.isSuccess = true;
      })
      .addCase(submitVote.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      });
  },
});

export const { resetVoteState } = voteSlice.actions;
export default voteSlice.reducer;