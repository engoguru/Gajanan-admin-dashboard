import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { Base_url } from '../../utils/Base_url';

const BASE_URL = `${Base_url}/jobseekers`;
const getAuthToken = () => localStorage.getItem('token');

// Fetch all job seekers
export const fetchAllJobSeekers = createAsyncThunk(
  'jobSeekerProfile/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      const res = await axios.get(`${BASE_URL}/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return res.data.profiles;
    } catch (err) {
      console.error(err);
      return rejectWithValue(err.response?.data || { message: 'Failed to fetch all profiles' });
    }
  }
);

// Fetch single profile by ID
export const fetchJobSeekerProfile = createAsyncThunk(
  'jobSeekerProfile/fetchSingle',
  async (id, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      const res = await axios.get(`${BASE_URL}/single/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log(res.data);
      return res.data.profile;
    } catch (err) {
      console.error(err);
      return rejectWithValue(err.response?.data || { message: 'Failed to fetch profile' });
    }
  }
);

const initialState = {
  profile: null,
  allProfiles: [],
  loading: false,
  error: null,
};

const jobSeekerProfileSlice = createSlice({
  name: 'jobSeekerProfile',
  initialState,
  reducers: {
    clearProfile: (state) => { state.profile = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllJobSeekers.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAllJobSeekers.fulfilled, (state, action) => {
        state.loading = false;
        state.allProfiles = action.payload;
        state.error = null;
      })
      .addCase(fetchAllJobSeekers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to fetch profiles';
      })
      .addCase(fetchJobSeekerProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchJobSeekerProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
        state.error = null;
      })
      .addCase(fetchJobSeekerProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to fetch profile';
      });
  },
});

export const { clearProfile } = jobSeekerProfileSlice.actions;
export default jobSeekerProfileSlice.reducer;
