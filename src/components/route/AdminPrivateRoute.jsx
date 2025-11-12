import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../Auth/Auth';

const allowedRoles = ['superadmin', 'admin', 'subadmin'];

const AdminPrivateRoute = () => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/" replace />;

  if (!allowedRoles.includes(user.registerAs)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default AdminPrivateRoute;