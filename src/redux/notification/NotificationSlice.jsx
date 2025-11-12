// src/redux/notifications/NotificationSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  list: [], // { id, message, type, timestamp }
  unreadCount: 0,
};

const NotificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    addNotification: (state, { payload }) => {
      state.list.unshift(payload);
      state.unreadCount += 1;
    },
    markAllRead: (state) => {
      state.unreadCount = 0;
    },
    clearNotifications: (state) => {
      state.list = [];
      state.unreadCount = 0;
    }
  },
});

export const { addNotification, markAllRead, clearNotifications } = NotificationSlice.actions;
export default NotificationSlice.reducer;
