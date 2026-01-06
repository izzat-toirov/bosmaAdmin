import React from 'react';
import { Navigate } from 'react-router-dom';
import { authService } from '../../services/authService';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const isAuthenticated = authService.isAuthenticated();
  const userRole = authService.getUserRole();

  console.log(
    'ProtectedRoute - isAuthenticated:',
    isAuthenticated,
    'userRole:',
    userRole
  );

  if (
    !isAuthenticated ||
    (userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN')
  ) {
    console.log('ProtectedRoute - Redirecting to login');
    return <Navigate to="/login" replace />;
  }

  console.log('ProtectedRoute - Access granted');
  return <>{children}</>;
};

export default ProtectedRoute;
