import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { Base_url } from '../../utils/Base_url';

const BASE_URL = `${Base_url}/colleges`;
const STUDENT_URL = `${Base_url}/colleges/students`;

const getAuthToken = () => localStorage.getItem('token');

// --- Existing College thunks ---
export const fetchCollegeAllpprofile = createAsyncThunk(
  'CollegeProfile/fetchall',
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

export const fetchCollegesProfile = createAsyncThunk(
  'CollegeProfile/fetchSingle',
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
  'CollegeProfile/fetchStudentsByCreatedBy',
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
  collegeprofiles: [],
  students: [],
  loading: false,
  error: null,
  step: 0,
};

const CollegeProfileSlice = createSlice({
  name: 'collegeProfile',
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
      // College profiles
      .addCase(fetchCollegeAllpprofile.fulfilled, (state, action) => {
        state.loading = false;
        state.collegeprofiles = action.payload;
        state.error = null;
      })
      .addCase(fetchCollegesProfile.pending, (state) => { state.loading = true; })
      .addCase(fetchCollegesProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
        state.error = null;
      })
      .addCase(fetchCollegesProfile.rejected, (state, action) => {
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

export const { setStep, clearError, clearStudents } = CollegeProfileSlice.actions;
export default CollegeProfileSlice.reducer;
