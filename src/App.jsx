import React from 'react';
import './App.css';
import { Navigate, Route, Routes } from 'react-router-dom';

import Layout from './Layout/Layout';
import AdminLogin from './pages/LoginPage';
import AdminPrivateRoute from './components/route/AdminPrivateRoute';
import SuperadminDashboard from './components/SuperadminDashboard/SuperadminDashboard';
import ChangePassword from './components/Profile/Chnagepassword';
import Unauthorized from './pages/Unauthorized';

import { useAuth } from './Auth/Auth';

function App() {
  const { loading, isAuthenticated } = useAuth(); // <-- you now have isAuthenticated!

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-lg font-semibold">Loading authentication...</div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/admin/dashboard" replace />
          ) : (
            <AdminLogin />
          )
        }
      />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Protected Routes */}
      <Route path="/admin" element={<AdminPrivateRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<SuperadminDashboard />} />
          <Route path="changepassword" element={<ChangePassword />} />
        </Route>
      </Route>

      {/* Catch-all redirect to login */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
