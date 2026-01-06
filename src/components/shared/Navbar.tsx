import { Bell } from 'lucide-react';

const Navbar = () => {
  return (
    <header className="sticky top-0 z-30 h-16 mx-0 mt-4 rounded-xl
      bg-gradient-to-r from-[#0f172a] via-[#020617] to-[#020617]
      border border-white/10 shadow-lg px-6"
    >
      <div className="flex items-center justify-between h-full">
        {/* Title */}
        <h2 className="text-base font-semibold tracking-wide text-white/90">
          Dashboard
        </h2>

        {/* Right */}
        <div className="flex items-center gap-4">
          {/* Notification */}
          <button className="relative group p-2 rounded-lg
            hover:bg-white/10 transition"
          >
            <Bell className="w-5 h-5 text-gray-300 group-hover:text-cyan-300 transition" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-400"></span>
          </button>

          {/* User */}
          <div className="flex items-center gap-2 cursor-pointer group">
            <div className="relative">
              <div className="w-9 h-9 rounded-lg
                bg-gradient-to-r from-indigo-500 to-cyan-500
                flex items-center justify-center
                text-white font-semibold shadow-md"
              >
                U
              </div>
              <span className="absolute inset-0 rounded-lg ring-2 ring-cyan-400/60 opacity-0 group-hover:opacity-100 transition"></span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
