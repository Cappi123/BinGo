import { useEffect, useState } from "react";
import { FaMoon, FaSun } from "react-icons/fa";

export default function ModeToggle() {
  const [isDark, setIsDark] = useState(false);

  // Initialize theme from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark") {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    } else {
      document.documentElement.classList.remove("dark");
      setIsDark(false);
    }
  }, []);

  const toggleMode = () => {
    const newMode = !isDark;
    setIsDark(newMode);
    if (newMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  return (
    <>
      {/* Desktop button with text */}
      <button
        onClick={toggleMode}
        className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-md 
                   bg-emerald-700 text-white hover:bg-emerald-600 transition-colors"
      >
        {isDark ? (
          <>
            <FaSun className="text-amber-400" />
            <span>Light Mode</span>
          </>
        ) : (
          <>
            <FaMoon className="text-slate-700" />
            <span>Dark Mode</span>
          </>
        )}
      </button>

      {/* Mobile button (icon-only) */}
      <button
        onClick={toggleMode}
        className="sm:hidden p-2 rounded-md bg-emerald-700 text-white hover:bg-emerald-600 transition-colors"
      >
        {isDark ? <FaSun className="w-6 h-6" /> : <FaMoon className="w-6 h-6" />}
      </button>
    </>
  );
}
