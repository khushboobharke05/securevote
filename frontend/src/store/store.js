import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./auth-slice";
import locationReducer from "./location-slice";
import userReducer from "./user-slice";
import adminReducer from "./admin-slice";
import electionReducer from "./election-slice";
import voteReducer from "./vote-slice";
import candidateReducer from "./candidate-slice";
import partyReducer from "./party-slice";
import analyticsReducer from "./analytics-slice";
import passwordReducer from "./password-slice";

const store = configureStore({
    reducer: {
        auth: authReducer,
        location: locationReducer,
        user: userReducer,
        admin: adminReducer,
        election: electionReducer,
        vote: voteReducer,
        candidate: candidateReducer,
        party: partyReducer,
        analytics: analyticsReducer,
        password: passwordReducer,
    }
})

export default store;