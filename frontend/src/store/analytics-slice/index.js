import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "@/api/axiosInstance";

export const fetchAnalytics = createAsyncThunk("analytics/fetch", async (id, { rejectWithValue }) => {
    try {
        const res = await axiosInstance.get(`/api/analytics/${id}`);
        return res.data;
    } catch (e) {
        return rejectWithValue(e.response?.data?.message || "Data extraction failed");
    }
});

const analyticsSlice = createSlice({
    name: "analytics",
    initialState: { national: null, statesData: {}, isLoading: false, error: null },
    extraReducers: (builder) => {
        builder.addCase(fetchAnalytics.pending, (s) => { s.isLoading = true; })
               .addCase(fetchAnalytics.fulfilled, (s, a) => {
                   s.isLoading = false;
                   s.national = a.payload.national;
                   s.statesData = a.payload.states;
               });
    }
});
export default analyticsSlice.reducer;