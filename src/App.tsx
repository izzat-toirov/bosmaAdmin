import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/Login';
import DashboardPage from './pages/Dashboard';
import UsersPage from './pages/Users';
import ProductsPage from './pages/Products';
import OrdersPage from './pages/Orders';

console.log('App Initialized');

function App() {
  // Check for token on app initialization
  const token = localStorage.getItem('token');

  // If no token exists and not on login page, redirect to login
  if (!token && window.location.pathname !== '/login') {
    console.log('No token found, redirecting to login');
    window.location.href = '/login';
    return null; // Return null to prevent rendering until redirect happens
  }

  return (
    <div className="App">
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<DashboardPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
