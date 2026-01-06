import React from 'react';
import { authService } from '../services/authService';

const Navbar: React.FC = () => {
  const userFullName = authService.getUserFullName() || 'Admin';

  return (
    <nav className="bg-white shadow">
      <div className="flex justify-between items-center p-4">
        <div className="text-xl font-semibold text-gray-800">
          {window.location.pathname
            .replace('/', '')
            .replace(/^\w/, (c) => c.toUpperCase()) || 'Dashboard'}
        </div>
        <div className="flex items-center">
          <div className="mr-4 text-gray-700">Welcome, {userFullName}</div>
          <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
            {userFullName.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
