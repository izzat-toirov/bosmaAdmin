import { Link, useLocation } from 'react-router-dom';
import { LogOut, Home, Users, Package, ShoppingCart } from 'lucide-react';
import { authService } from '../../services/authService';

const Sidebar = () => {
  const location = useLocation();
  const fullName = authService.getUserFullName();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: Home },
    { name: 'Users', path: '/users', icon: Users },
    { name: 'Products', path: '/products', icon: Package },
    { name: 'Orders', path: '/orders', icon: ShoppingCart },
  ];

  const handleLogout = () => {
    authService.logout();
    window.location.href = '/login';
  };

  return (
    <div
      className="w-64 bg-gray-800 text-white h-screen fixed left-0 top-0 overflow-y-auto"
      style={{ minWidth: '250px' }}
    >
      <div className="p-4 border-b border-gray-700">
        <h1 className="text-xl font-bold">Admin Panel</h1>
      </div>
      <nav className="mt-4">
        <ul>
          {navItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <li key={item.name}>
                <Link
                  to={item.path}
                  className={`flex items-center px-4 py-3 transition-all duration-200 ${
                    location.pathname === item.path
                      ? 'bg-white/10 text-white border-l-4 border-blue-500'
                      : 'text-gray-300 hover:bg-slate-700'
                  }`}
                >
                  <IconComponent className="mr-3" size={18} />
                  <span>{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div
        className="absolute bottom-0 w-64 p-4 border-t border-gray-700"
        style={{ minWidth: '250px' }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-white">{fullName}</p>
            <p className="text-xs text-gray-400">Admin</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
