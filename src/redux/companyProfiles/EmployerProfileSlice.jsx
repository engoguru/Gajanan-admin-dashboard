import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { Base_url } from '../../utils/Base_url';

const BASE_URL = `${Base_url}/employers`;


const getAuthToken = () => localStorage.getItem('token');


export const createEmployerProfile = createAsyncThunk(
  'EmployerProfile/create',
  async (formData, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      const res = await axios.post(
        BASE_URL,
        formData,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return res.data.profile;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to create profile' });
    }
  }
);

export const updateEmployerProfile = createAsyncThunk(
  'EmployerProfile/update',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      const res = await axios.put(
        `${BASE_URL}/update/${id}`,
        formData,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return res.data.profile;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to update profile' });
    }
  }
);


export const fetchEmployerProfile = createAsyncThunk(
  'EmployerProfile/fetchSingle',
  async (id, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      const res = await axios.get(
        `${BASE_URL}/single/${id}`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log(res.data);
      return res.data;

    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to fetch profile' });
    }
  }
);

export const fetchEmployerAllpprofile = createAsyncThunk(
  'EmployerProfile/fetchall',
  async (_, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      const res = await axios.get(
        `${BASE_URL}/all`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return res.data.profiles;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to fetch profile' });
    }
  }
);

const initialState = {
  profile: null,
  employerprofiles: [],
  loading: false,
  error: null,
  step: 0,
};

const EmployerProfileSlice = createSlice({
  name: 'employerProfile',
  initialState,
  reducers: {
    setStep: (state, action) => { state.step = action.payload; },
    clearError: (state) => { state.error = null; },
    employerprofileCreated: (state, action) => { state.profile = action.payload; },
    employerprofileUpdated: (state, action) => {
      if (state.profile && state.profile._id === action.payload.id) {
        state.profile = { ...state.profile, ...action.payload };
      }
    },
    employerprofileDeleted: (state, action) => {
      if (state.profile && state.profile._id === action.payload) {
        state.profile = null;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createEmployerProfile.pending, (state) => { state.loading = true; })
      .addCase(createEmployerProfile.fulfilled, (state, action) => {
        state.loading = false; state.profile = action.payload; state.error = null;
      })
      .addCase(createEmployerProfile.rejected, (state, action) => {
        state.loading = false; state.error = action.payload?.message || 'Failed to create profile';
      })
      .addCase(updateEmployerProfile.pending, (state) => { state.loading = true; })
      .addCase(updateEmployerProfile.fulfilled, (state, action) => {
        state.loading = false; state.profile = action.payload; state.error = null;
      })
      .addCase(updateEmployerProfile.rejected, (state, action) => {
        state.loading = false; state.error = action.payload?.message || 'Failed to update profile';
      })
      .addCase(fetchEmployerProfile.pending, (state) => { state.loading = true; })
      .addCase(fetchEmployerProfile.fulfilled, (state, action) => {
        state.loading = false; state.profile = action.payload; state.error = null;
      })
      .addCase(fetchEmployerAllpprofile.fulfilled, (state, action) => {
        state.loading = false; state.employerprofiles = action.payload; state.error = null;
      })
      .addCase(fetchEmployerProfile.rejected, (state, action) => {
        state.loading = false; state.error = action.payload?.message || 'Failed to fetch profile';
      });
  },
});

export const {
  setStep, clearError, employerprofileCreated, employerprofileUpdated, employerprofileDeleted,
} = EmployerProfileSlice.actions;

export default EmployerProfileSlice.reducer;
