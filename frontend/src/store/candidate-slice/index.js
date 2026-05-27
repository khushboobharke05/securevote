import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "@/api/axiosInstance";

// --- ASYNC THUNKS ---

// Voter View: Fetch candidates for a specific election and user constituency
export const fetchVoterCandidates = createAsyncThunk(
  "candidates/fetchVoterCandidates",
  async ({ electionId, userId }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `/elections/${electionId}/my-candidates?userId=${userId}`
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to load candidates");
    }
  }
);

// Admin Part 1: Search Voter by Email for promotion
export const searchVoterByEmail = createAsyncThunk(
  "candidate/searchVoter",
  async (email, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/admin/searchVoter?email=${email}`);
      console.log("Search Voter Response:", response.data);
      return response.data;
    } catch (error) {
      return rejectWithValue("Voter identity not found");
    }
  }
);

// Admin Part 1: Promote User to Candidate status
export const createCandidate = createAsyncThunk(
  "candidate/create",
  async (userId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/admin/createCandidate", { userId });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Promotion failed");
    }
  }
);

// Admin Part 2: Complex Registration (Resolve 4 names -> IDs -> Final Post)
export const registerCandidateByNames = createAsyncThunk(
    "candidate/registerByNames",
    async (formNames, { rejectWithValue }) => {
        try {
            // 1. Resolve all names simultaneously using allSettled
            const results = await Promise.allSettled([
                axiosInstance.get(`/admin/candidate?name=${formNames.candidateName}`),
                axiosInstance.get(`/admin/election?name=${formNames.electionName}`),
                axiosInstance.get(`/admin/party?name=${formNames.partyName}`),
                axiosInstance.get(`/admin/constituency?name=${formNames.constituencyName}`)
            ]);

            const errors = [];
            const data = {};
            const fieldLabels = ["Candidate", "Election", "Party", "Constituency"];

            // 2. Check each result
            results.forEach((res, index) => {
                if (res.status === "rejected") {
                    errors.push(`${fieldLabels[index]} not found`);
                } else {
                    data[fieldLabels[index]] = res.value.data;
                }
            });
            console.log("Resolution Results:", data, errors);

            // 3. Return all errors if any exist
            if (errors.length > 0) {
                return rejectWithValue(errors.join(", "));
            }

            // 4. Construct Payload
            const payload = {
                candidateId: data.Candidate.id,
                electionId: data.Election.id,
                partyId: data.Party.id,
                constituency: data.Constituency.id
            };
            console.log("Resolved Payload for Registration:", payload);

            // 5. Final Registration
            const response = await axiosInstance.post("/admin/registerCandidate", payload);
            console.log("Candidate Registration Response:", response.data);
            return response.data;
        } catch (error) {
            console.log("Registration Error:", error.response);
            return rejectWithValue(error.response?.data?.message || "Internal registration error");
        }
    }
);
// export const registerCandidateByNames = createAsyncThunk(
//   "candidate/registerByNames",
//   async (formNames, { rejectWithValue }) => {
//     try {
//       // 1. Fetch full objects in parallel from the resolve endpoints
//       const [candRes, electRes, partyRes, locRes] = await Promise.all([
//         axiosInstance.get(`/admin/candidate?name=${formNames.candidateName}`),
//         axiosInstance.get(`/admin/election?name=${formNames.electionName}`),
//         axiosInstance.get(`/admin/party?name=${formNames.partyName}`),
//         axiosInstance.get(`/admin/constituency?name=${formNames.constituencyName}`)
//       ]);

//       // 2. Extract IDs from the backend's full object response
//       const payload = {
//         candidateId: candRes.data.candidateId,
//         electionId: electRes.data.id,
//         partyId: partyRes.data.id,
//         constituency: locRes.data.id
//       };

//       // 3. Final Registration POST
//       const response = await axiosInstance.post("/admin/registerCandidate", payload);
//       console.log("Candidate Registration Response:", response.data);
//       return response.data;
//     } catch (error) {
//       return rejectWithValue(error.response?.data?.message || "Resolution error: Check spelling of names.");
//     }
//   }
// );

// Admin Part 4: Search Candidates (Dossiers) by Name
// export const searchCandidates = createAsyncThunk(
//   "candidate/search",
//   async (name, { rejectWithValue }) => {
//     try {
//       const response = await axiosInstance.get(`/admin/searchCandidates?name=${name}`);
//       return response.data;
//     } catch (error) {
//       return rejectWithValue("Dossier search failed");
//     }
//   }
// );

// export const searchCandidates = createAsyncThunk(
//   "candidate/search",
//   async (name, { rejectWithValue }) => {
//     try {
//       const response = await axiosInstance.get(`/admin/searchCandidates?name=${name}`);
//       const rawData = response.data;

//       // --- GROUPING LOGIC ---
//       // We group by Candidate ID so one card appears per person
//       const grouped = rawData.reduce((acc, current) => {
//         const candId = current.candidateId.candidateId;
//         if (!acc[candId]) {
//           acc[candId] = {
//             ...current.candidateId, // Candidate info
//             elections: []           // Array to hold all their election participations
//           };
//         }
//         acc[candId].elections.push({
//           electionName: current.electionId.electionName,
//           electionYear: current.electionId.electionDate, // Extract year from date
//           partyName: current.partyId.partyName,
//           constituencyName: current.constituency.name,
//           // Dummy logic for status until you build the result engine
//           status: Math.random() > 0.5 ? "Winner" : "Participating" 
//         });
//         return acc;
//       }, {});

//       return Object.values(grouped); 
//     } catch (error) {
//       return rejectWithValue("Dossier search failed");
//     }
//   }
// );

export const searchCandidates = createAsyncThunk(
  "candidate/search",
  async (name, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/admin/searchCandidates?name=${name}`);
      const rawData = response.data;
      console.log("Raw Search Data:", rawData);
      const grouped = rawData.reduce((acc, current) => {
        const candId = current.candidateId.candidateId;
        if (!acc[candId]) {
          acc[candId] = { ...current.candidateId, elections: [] };
        }
        acc[candId].elections.push({
          id: current.id, // CandidateElection ID for deletion
          electionName: current.electionId.electionName,
          partyName: current.partyId.partyName,
          constituencyName: current.constituency.name,
          startDate: current.electionId.startDate,
          endDate: current.electionId.endDate,
        });
        return acc;
      }, {});

      return Object.values(grouped);
    } catch (error) {
      return rejectWithValue("Search failed");
    }
  }
);

export const removeCandidateRegistration = createAsyncThunk(
  "candidate/removeRegistration",
  async (registrationId, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/admin/removeRegistration/${registrationId}`);
      return registrationId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Revocation failed.");
    }
  }
);
// --- SLICE ---

const candidateSlice = createSlice({
  name: "candidate",
  initialState: {
    list: [],         // Holds ballot candidates or dossier results
    foundVoter: null, // Holds voter found by email before promotion
    isLoading: false,
    error: null
  },
  reducers: {
    clearVoter: (state) => {
      state.foundVoter = null;
    },
    clearSearch: (state) => {
      state.list = [];
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // 1. fetchVoterCandidates Cases
      .addCase(fetchVoterCandidates.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchVoterCandidates.fulfilled, (state, action) => {
        state.isLoading = false;
        state.list = action.payload;
      })
      .addCase(fetchVoterCandidates.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // 2. searchVoterByEmail Cases
      .addCase(searchVoterByEmail.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchVoterByEmail.fulfilled, (state, action) => {
        state.isLoading = false;
        state.foundVoter = action.payload;
      })
      .addCase(searchVoterByEmail.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // 3. createCandidate Cases
      .addCase(createCandidate.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createCandidate.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(createCandidate.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // 4. registerCandidateByNames Cases
      .addCase(registerCandidateByNames.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerCandidateByNames.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(registerCandidateByNames.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // 5. searchCandidates Cases (Dossiers)
      .addCase(searchCandidates.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchCandidates.fulfilled, (state, action) => {
        state.isLoading = false;
        state.list = action.payload;
      })
      .addCase(searchCandidates.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(removeCandidateRegistration.fulfilled, (state, action) => {
        state.list = state.list.map(candidate => ({
          ...candidate,
          elections: candidate.elections.filter(e => e.id !== action.payload)
        })).filter(c => c.elections.length > 0);
        state.isLoading = false;
      });
  },
});

export const { clearVoter, clearSearch } = candidateSlice.actions;
export default candidateSlice.reducer;