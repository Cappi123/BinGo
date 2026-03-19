import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import { useAuth } from "../lib/AuthContext";
import { FaGoogle } from "react-icons/fa";

export default function Login() {
  const { user, loading, signupGoogle, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      // Redirect logged-in users to /me
      navigate("/me", { replace: true });
    }
  }, [user, loading]);

  // Disable scrolling
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto"; // restore on unmount
    };
  }, []);

  if (loading) return null;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    setSubmitting(true);
    const success = await login(email, password);
    setSubmitting(false);

    if (success) {
      navigate("/me");
    } else {
      setError("Login failed. Check your credentials.");
    }
  };

  return (
    <AppShell>
      <div className="min-h-screen grid md:grid-cols-2">
        {/* Left side: brand / pitch */}
        <div
          className="hidden md:flex flex-col min-h-screen p-10 
                bg-gradient-to-br from-emerald-50 to-teal-100 
                dark:from-gray-950 dark:to-slate-800 
                border-r border-slate-200 dark:border-black"
        >
          {/* Main content, vertically centered */}
          <div className="flex-1 flex flex-col justify-center items-start md:items-start">
            <h1 className="text-3xl font-bold mb-3">Welcome Back</h1>
            <p>
              Log in to find nearby recycling bins, track your activity and earn
              rewards.
            </p>
          </div>

          {/* Footer, pinned to bottom */}
          <div className="pb-16 text-xs text-slate-700 dark:text-slate-100 mt-10 md:text-left">
            © {new Date().getFullYear()} BinGo. All rights reserved.
          </div>
        </div>

        {/* Right: form */}
        <div className="flex items-center justify-center p-6 text-slate-700 dark:text-slate-100 bg-gradient-to-bl dark:from-gray-700 dark:to-slate-800">
          <div className="w-full max-w-md">
            <h2 className="text-2xl font-bold tracking-tight mb-6">Log in</h2>
            <form onSubmit={onSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium dark:text-slate-100"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100
      dark:placeholder-slate-400 dark:focus:ring-emerald-500"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium dark:text-slate-100"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    className="text-xs text-emerald-700 hover:underline dark:text-blue-400"
                  >
                    {showPwd ? "Hide" : "Show"}
                  </button>
                </div>
                <input
                  id="password"
                  type={showPwd ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100
      dark:placeholder-slate-400 dark:focus:ring-emerald-500"
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitting ? "Logging in..." : "Log in"}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <hr className="flex-grow border-slate-300" />
              <span className="text-sm text-slate-500">or</span>
              <hr className="flex-grow border-slate-300" />
            </div>

            <button
              type="button"
              onClick={signupGoogle}
              className="flex items-center justify-center w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-700 hover:bg-gray-50 active:bg-gray-100 transition-colors duration-200 text-lg shadow-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100
      dark:placeholder-slate-400 dark:focus:ring-emerald-500"
            >
              <FaGoogle className="mr-2 text-[#4285F4]" />
              Sign in with Google
            </button>

            <p className="mt-4 text-sm text-slate-700 dark:text-slate-100">
              Don{"'"}t have an account?{" "}
              <Link to="/signup" className="text-emerald-700 hover:underline dark:text-blue-400">
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
