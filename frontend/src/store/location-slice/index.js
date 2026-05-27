import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchStates = createAsyncThunk(
  "location/fetchStates",
  async (_, { rejectWithValue }) => {
    try{
        const res = await axios.get("http://localhost:8095/location/1");
        console.log(res.data)
        return res.data;
    } catch (error) {
        console.log(error)
        return rejectWithValue(error.response.data);
    }
  }
);

export const fetchCities = createAsyncThunk(
  "location/fetchCities",
  async (stateId, { rejectWithValue }) => {
    try {
        const res = await axios.get(`http://localhost:8095/location/${stateId}`);
        return res.data;
    } catch (error) {
        return rejectWithValue(error?.response?.data);
    }
  }
);

const locationSlice = createSlice({
    name: "location",
    initialState: {
        states: [],
        cities: [],
        isLoading: false,
        error: null,
    },
    reducers: {
        clearCities: (state) => {
            state.cities = [];
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchStates.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(fetchStates.fulfilled, (state, action) => {
                state.isLoading = false;
                console.log("STATES DATA:", action.payload);
                state.states = action.payload;
            })
            .addCase(fetchStates.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload || "Failed to fetch states";
            })
            .addCase(fetchCities.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(fetchCities.fulfilled, (state, action) => {
                state.isLoading = false;
                state.cities = action.payload;
            })
            .addCase(fetchCities.rejected, (state) => {
                state.isLoading = false;
                state.error = action.payload || "Failed to fetch cities";
            });
    },
});

export const { clearCities } = locationSlice.actions;
export default locationSlice.reducer;