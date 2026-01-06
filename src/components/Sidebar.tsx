import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  LogOut,
} from 'lucide-react';
import { authService } from '../services/authService';

const Sidebar: React.FC = () => {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    authService.logout();
    window.location.href = '/login';
  };

  return (
    <div className="bg-gray-800 text-white h-full w-64 flex-shrink-0">
      <div className="p-4">
        <h1 className="text-xl font-bold">Admin Panel</h1>
      </div>

      <nav className="mt-6">
        <Link
          to="/dashboard"
          className={`flex items-center px-4 py-3 ${
            isActive('/dashboard') || isActive('/')
              ? 'bg-gray-900'
              : 'hover:bg-gray-700'
          }`}
        >
          <LayoutDashboard className="mr-3" size={20} />
          <span>Dashboard</span>
        </Link>

        <Link
          to="/users"
          className={`flex items-center px-4 py-3 ${
            isActive('/users') ? 'bg-gray-900' : 'hover:bg-gray-700'
          }`}
        >
          <Users className="mr-3" size={20} />
          <span>Users</span>
        </Link>

        <Link
          to="/products"
          className={`flex items-center px-4 py-3 ${
            isActive('/products') ? 'bg-gray-900' : 'hover:bg-gray-700'
          }`}
        >
          <Package className="mr-3" size={20} />
          <span>Products</span>
        </Link>

        <Link
          to="/orders"
          className={`flex items-center px-4 py-3 ${
            isActive('/orders') ? 'bg-gray-900' : 'hover:bg-gray-700'
          }`}
        >
          <ShoppingCart className="mr-3" size={20} />
          <span>Orders</span>
        </Link>
      </nav>

      <div className="absolute bottom-0 w-64 p-4 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="flex items-center w-full px-4 py-3 text-red-400 hover:bg-gray-700 rounded"
        >
          <LogOut className="mr-3" size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
