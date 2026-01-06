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
    <aside className="fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-[#0f172a] via-[#020617] to-black text-white shadow-2xl">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-white/10">
        <h1 className="text-2xl font-extrabold tracking-wide bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
          Admin Panel
        </h1>
      </div>

      {/* Navigation */}
      <nav className="px-4 py-6 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path;

          return (
            <Link
              key={item.name}
              to={item.path}
              className={`group relative flex items-center gap-4 px-5 py-3 rounded-xl transition-all duration-300
                ${
                  active
                    ? 'bg-gradient-to-r from-indigo-600/40 to-cyan-600/30 shadow-lg'
                    : 'hover:bg-white/5'
                }`}
            >
              {/* Active Indicator */}
              {active && (
                <span className="absolute left-0 h-8 w-1 rounded-r bg-cyan-400"></span>
              )}

              <Icon
                size={20}
                className={`transition-all duration-300
                  ${
                    active
                      ? 'text-cyan-300 scale-110'
                      : 'text-gray-400 group-hover:text-white group-hover:scale-110'
                  }`}
              />

              <span
                className={`font-medium tracking-wide transition-colors
                  ${
                    active
                      ? 'text-white'
                      : 'text-gray-300 group-hover:text-white'
                  }`}
              >
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* User & Logout */}
      <div className="absolute bottom-0 left-0 w-full px-4 py-4 border-t border-white/10">
        <div className="flex items-center justify-between rounded-xl bg-white/5 p-4 hover:bg-white/10 transition">
          <div>
            <p className="text-sm font-semibold text-white">{fullName}</p>
            <p className="text-xs text-cyan-400">Administrator</p>
          </div>

          <button
            onClick={handleLogout}
            className="group p-2 rounded-full bg-red-500/10 hover:bg-red-500 transition"
            title="Logout"
          >
            <LogOut
              size={18}
              className="text-red-400 group-hover:text-white group-hover:rotate-12 transition-transform"
            />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
