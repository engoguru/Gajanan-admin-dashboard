import { createSlice } from "@reduxjs/toolkit";

// Try to hydrate from localStorage if you want persistence
const initialUser = (() => {
  try {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
})();

const initialToken = localStorage.getItem("token") || null;

const initialState = {
  currentUser: initialUser, // { _id, fullName, email, registerAs, accessibleRegisterAs, ... }
  token: initialToken,
  loading: false,
  error: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser(state, action) {
      state.currentUser = action.payload.user;
      state.token = action.payload.token || null;
      state.error = null;
      // Save to localStorage for persistence (optional)
      if (action.payload.user)
        localStorage.setItem("currentUser", JSON.stringify(action.payload.user));
      if (action.payload.token)
        localStorage.setItem("token", action.payload.token);
    },
    clearUser(state) {
      state.currentUser = null;
      state.token = null;
      state.error = null;
      localStorage.removeItem("currentUser");
      localStorage.removeItem("token");
    },
    setLoading(state, action) {
      state.loading = action.payload;
    },
    setError(state, action) {
      state.error = action.payload;
    },
    updateAccessibleRegisterAs(state, action) {
      if (state.currentUser) {
        state.currentUser.accessibleRegisterAs = action.payload;
        // Also persist change
        localStorage.setItem("currentUser", JSON.stringify(state.currentUser));
      }
    },
  },
});

export const {
  setUser,
  clearUser,
  setLoading,
  setError,
  updateAccessibleRegisterAs,
} = userSlice.actions;

export default userSlice.reducer;
