import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "@/api/axiosInstance";

export const fetchAllParties = createAsyncThunk("party/fetchAll", async (_, { rejectWithValue }) => {
    try {
        const response = await axiosInstance.get("/party");
        return response.data;
    } catch (error) { return rejectWithValue("Failed to load parties"); }
});

export const searchParties = createAsyncThunk("party/search", async (name, { rejectWithValue }) => {
    try {
        const response = await axiosInstance.get(`/party/search?name=${name}`);
        return response.data;
    } catch (error) { return rejectWithValue("Search failed"); }
});

export const createParty = createAsyncThunk("party/create", async (partyData, { rejectWithValue }) => {
    try {
        // Points to @PostMapping("/createParty")
        const response = await axiosInstance.post("/admin/createParty", partyData);
        return response.data;
    } catch (error) {
        return rejectWithValue(error.response?.data?.message || "Creation failed");
    }
});

const partySlice = createSlice({
    name: "party",
    initialState: { list: [], isLoading: false, error: null },
    reducers: {
        clearPartyList: (state) => {
            state.list = [];
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAllParties.fulfilled, (state, action) => { state.list = action.payload; state.isLoading = false; })
            .addCase(searchParties.fulfilled, (state, action) => { state.list = action.payload; state.isLoading = false; })
            .addMatcher(action => action.type.endsWith('/pending'), (state) => { state.isLoading = true; })
            .addMatcher(action => action.type.endsWith('/rejected'), (state, action) => { 
                state.isLoading = false; 
                state.error = action.payload; 
            });
    }
});

export const { clearPartyList } = partySlice.actions;
export default partySlice.reducer;