import { useState } from "react";
import { Link } from "react-router-dom";
import ModeToggle from "./ModeToggle";
import { HiOutlineMenu, HiOutlineX } from "react-icons/hi";

export default function PublicNavBar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-emerald-900 backdrop-blur border-slate-200">
      <div className="w-full px-4 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl font-extrabold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
            BinGo
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden sm:flex items-center gap-3">
          <ModeToggle />
          <Link
            to="/public-map"
            className="px-4 py-2 rounded-md bg-emerald-700 text-white hover:bg-emerald-600 transition-colors"
          >
            Map
          </Link>
          <Link
            to="/login"
            className="px-4 py-2 rounded-md bg-emerald-700 text-white hover:bg-emerald-600 transition-colors"
          >
            Log in
          </Link>
        </div>

        {/* Mobile Buttons: hamburger + mode toggle */}
        <div className="flex items-center gap-2 sm:hidden">
          <ModeToggle /> {/* mobile icon only */}
          <button
            className="p-2 rounded-md bg-emerald-700 text-white hover:bg-emerald-600 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? (
              <HiOutlineX className="w-6 h-6" />
            ) : (
              <HiOutlineMenu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="sm:hidden bg-emerald-600 dark:bg-zinc-900 border-t border-slate-200 dark:border-zinc-700">
          <div className="flex flex-col px-4 py-2 gap-2">
            <Link
              to="/public-map"
              onClick={() => setMobileOpen(false)}
              className="w-full text-center px-4 py-2 rounded-md bg-white text-emerald-600 hover:bg-emerald-100 dark:bg-zinc-800 dark:text-slate-200 dark:hover:bg-zinc-700 transition-colors"
            >
              Map
            </Link>
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="w-full text-center px-4 py-2 rounded-md bg-white text-emerald-600 hover:bg-emerald-100 dark:bg-zinc-800 dark:text-slate-200 dark:hover:bg-zinc-700 transition-colors"
            >
              Log in
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
