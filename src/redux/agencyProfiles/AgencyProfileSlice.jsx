import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { Base_url } from '../../utils/Base_url';

const BASE_URL = `${Base_url}/agencies`;
const STUDENT_URL = `${Base_url}/agencies/students`;

const getAuthToken = () => localStorage.getItem('token');

export const fetchAgencyAllpprofile = createAsyncThunk(
  'AgencyProfile/fetchall',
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

export const fetchAgencyProfile = createAsyncThunk(
  'AgencyProfile/fetchSingle',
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
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to fetch profile' });
    }
  }
);

// --- NEW: Fetch students by createdBy ---
export const fetchStudentsByCreatedBy = createAsyncThunk(
  'AgencyProfile/fetchStudentsByCreatedBy',
  async (userId, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      const res = await axios.get(
        `${STUDENT_URL}/created-by/${userId}`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return res.data.students; // expects { students: [...] }
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to fetch students' });
    }
  }
);

// --- Updated initialState with students ---
const initialState = {
  profile: null,
  agencyprofiles: [],
  students: [],
  loading: false,
  error: null,
  step: 0,
};

const AgencyProfileSlice = createSlice({
  name: 'agencyProfile',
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
    clearStudents: (state) => { state.students = []; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAgencyAllpprofile.fulfilled, (state, action) => {
        state.loading = false;
        state.agencyprofiles = action.payload;
        state.error = null;
      })
      .addCase(fetchAgencyProfile.pending, (state) => { state.loading = true; })
      .addCase(fetchAgencyProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
        state.error = null;
      })
      .addCase(fetchAgencyProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to fetch profile';
      })
      // Student profiles by createdBy
      .addCase(fetchStudentsByCreatedBy.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStudentsByCreatedBy.fulfilled, (state, action) => {
        state.loading = false;
        state.students = action.payload;
        state.error = null;
      })
      .addCase(fetchStudentsByCreatedBy.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to fetch students';
      });
  },
});

export const { setStep, clearError, clearStudents } = AgencyProfileSlice.actions;
export default AgencyProfileSlice.reducer;
