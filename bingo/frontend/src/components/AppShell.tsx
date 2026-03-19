// src/components/AppShell.tsx
import React from "react";

type Props = {
  children: React.ReactNode;
  bottomNav?: React.ReactNode;
  /** When true, vertically centers the page content */
  center?: boolean;
  /** When true, wraps children in a narrow container (old look).
   * Default = false → full width.
   */
  narrow?: boolean;
};

export default function AppShell({
  children,
  bottomNav,
  center,
  narrow = false,
}: Props) {
  // Height of your fixed bottom nav (adjust if needed)
  const NAV_H = 64;

  // If centering AND bottomNav exist → adjust height visually
  const mainMinHeight =
    bottomNav && center ? `calc(100dvh - ${NAV_H}px)` : `100dvh`;

  return (
    <div
      className="relative min-h-[100dvh] w-full bg-zinc-50 text-zinc-900 bg-gradient-to-br from-emerald-50 to-teal-50
    dark:from-gray-950 dark:to-slate-800 dark:text-gray-100"
    >
      {/* Main content area */}
      <main
        className={[
          "w-full", // full width, no max-w or mx-auto constraints
          center ? "grid place-items-center" : "",
          bottomNav ? "pb-28" : "pb-6",
        ].join(" ")}
        style={{ minHeight: mainMinHeight }}
      >
        {/* Narrow container optional for small pages like Login/Signup */}
        <div className={narrow ? "mx-auto w-full max-w-screen-sm" : "w-full"}>
          {children}
        </div>
      </main>

      {/* Fixed bottom navigation */}
      {bottomNav && (
        <div
          className="fixed inset-x-0 bottom-0 z-50 border-t bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/70 dark:bg-zinc-900/80"
          style={{ height: NAV_H }}
        >
          <div className="flex h-full w-full items-center justify-center px-4 pb-[env(safe-area-inset-bottom)]">
            {bottomNav}
          </div>
        </div>
      )}
    </div>
  );
}
