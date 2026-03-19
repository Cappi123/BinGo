import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import { useAuth } from "../lib/AuthContext";
import { FaGoogle } from "react-icons/fa";

export default function Signup() {
  const nav = useNavigate();
  const { user, loading, signup, signupGoogle } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string[]>([]);

  useEffect(() => {
    if (!loading && user) {
      // Redirect logged-in users to /me
      nav("/me", { replace: true });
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

  const validatePassword = (password: string): string[] => {
    const errors: string[] = [];

    if (password.length < 12) {
      errors.push("Password must be at least 12 characters long");
    }
    if (!/[A-Z]/.test(password)) {
      errors.push("Password must contain at least one uppercase letter");
    }
    if (!/[a-z]/.test(password)) {
      errors.push("Password must contain at least one lowercase letter");
    }
    if (!/\d/.test(password)) {
      errors.push("Password must contain at least one number");
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push("Password must contain at least one special character");
    }

    return errors;
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    setError(validatePassword(newPassword));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError([]);

    const passwordErrors = validatePassword(password);

    if (passwordErrors.length > 0) {
      setError(passwordErrors);
      return;
    }

    if (password !== confirm) {
      setError(["Passwords don't match"]);
      return;
    }

    setSubmitting(true);

    try {
      const { success, created, error } = await signup(email.trim(), password);

      if (error) {
        setError([error]);
        return;
      }

      if (success) {
        if (created) {
          alert("Account created! Check your email for the confirmation link.");
        }

        nav("/me");
      }
    } catch (err: any) {
      setError([err?.message || "Signup failed. Please try again."]);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <div className="min-h-screen grid md:grid-cols-2">
        {/* Left side: brand / pitch */}
        <div
          className="hidden md:flex flex-col p-10 
                bg-gradient-to-br from-emerald-50 to-teal-100 
                dark:from-gray-950 dark:to-slate-800 
                border-r border-slate-200 dark:border-black"
        >
          {/* Main content, vertically centered */}
          <div className="flex-1 flex flex-col justify-center items-start md:items-start">
            <h1 className="text-3xl font-bold mb-3">
              Create your BinGo account
            </h1>
            <p>
              Join our community of recyclers. Track your activity and earn
              rewards for sustainable actions.
            </p>
          </div>

          {/* Footer, pinned to bottom */}
          <div className="pb-16 text-xs text-slate-700 dark:text-slate-100 mt-10 md:text-left">
            © {new Date().getFullYear()} BinGo. All rights reserved.
          </div>
        </div>

        {/* Right form */}
        <div className="flex items-center justify-center p-6 bg-gradient-to-bl dark:from-gray-700 dark:to-slate-800">
          <div className="w-full max-w-md">
            <h2 className="text-2xl font-bold tracking-tight mb-6">Sign Up</h2>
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
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-slate-300 bg-white
                             px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-600
                             dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100
                             dark:placeholder-slate-400 dark:focus:ring-emerald-500"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium dark:text-slate-100"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={handlePasswordChange}
                  className="mt-2 w-full rounded-lg border border-slate-300 bg-white
                             px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-600
                             dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100
                             dark:placeholder-slate-400 dark:focus:ring-emerald-500"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm"
                  className="block text-sm font-medium dark:text-slate-100"
                >
                  Confirm password
                </label>
                <input
                  id="confirm"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-slate-300 bg-white
                             px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-600
                             dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100
                             dark:placeholder-slate-400 dark:focus:ring-emerald-500"
                  placeholder="••••••••"
                />
              </div>

              {error.length > 0 && (
                <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
                  <ul className="list-disc pl-4">
                    {error.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitting ? "Creating account..." : "Create account"}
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
              Already have an account?{" "}
              <Link to="/login" className="text-emerald-700 hover:underline dark:text-blue-400">
                Log in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
