// Public Map is currently used for both public and private routes

import React, { useState, useMemo, useEffect } from "react";
import AppShell from "../components/AppShell";
import MapView from "../components/MapView";
import { useNearbyBins } from "../lib/hooks/bins";
import type { LatLng } from "../lib/geo";

export default function PrivateMap(): React.ReactElement {
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [userPosition, setUserPosition] = useState<LatLng | null>(null);
  const [filterOptions, setFilterOptions] = useState<string[]>([]);

  // --- Get current user position ---
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserPosition({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        (err) => {
          console.warn("User location not available:", err);
          // Default to NTU
          setUserPosition({
            lat: 1.3483,
            lng: 103.6831,
          });
        },
        { enableHighAccuracy: true }
      );
    } else {
      // If geolocation API not available at all
      setUserPosition({
        lat: 1.3483,
        lng: 103.6831,
      });
    }
  }, []);

  // Disable scrolling
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        document.body.style.overflow = "hidden"; // disable on desktop
      } else {
        document.body.style.overflow = "auto"; // allow on mobile
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize(); // call once on mount

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // --- Fetch bins from Supabase using existing hook ---
  const {
    data: bins,
    isLoading: isBinsLoading,
    isError: isBinsError,
  } = useNearbyBins(userPosition, 1000);
  useEffect(() => {
    if (bins && bins.length > 0) {
      // Collect all unique waste types from bins
      const types = new Set<string>();
      bins.forEach((bin: any) => {
        (bin.waste_types ?? []).forEach((t: string) => types.add(t));
      });

      // Update filter options sorted alphabetically
      setFilterOptions(Array.from(types).sort());
    } else {
      setFilterOptions([]);
    }
  }, [bins]);

  // --- Toggle filters ---
  const toggleFilter = (type: string) => {
    setSelectedFilters((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  // --- Filtering logic ---
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let results = bins || [];

    if (!results || results.length === 0) return [];

    // Step 1: Filter by search query (if any)
    if (q) {
      results = results.filter((l: any) =>
        [l.name, l.address, ...(l.waste_types ?? [])].some((s) =>
          String(s ?? "")
            .toLowerCase()
            .includes(q)
        )
      );
    }

    // Step 2: Filter by selected waste type filters
    if (selectedFilters.length > 0) {
      results = results.filter((l: any) =>
        (l.waste_types ?? []).some((t: string) => selectedFilters.includes(t))
      );
    }

    // Step 3: Sort by distance (shortest first)
    results = results.sort((a: any, b: any) => a.dist_meters - b.dist_meters);

    // Step 4: Return top 10
    return results.slice(0, 10);
  }, [query, selectedFilters, bins]);

  return (
    <AppShell>
      <div className="pt-4 w-full">
        {/* Header */}
        <div className="w-full px-4 lg:px-8">
          <header className="mb-4">
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
              BinGo Locations
            </h1>
            <p className="text-sm text-slate-600">Manage and view bins</p>
          </header>
        </div>

        {/* Grid Layout */}
        <div className="grid lg:grid-cols-3 gap-6 px-4 lg:px-8">
          {/* Left Panel */}
          <aside className="lg:col-span-1 flex flex-col gap-4 h-[600px]">
            {/* Search */}
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-300" />
              <input
                type="text"
                placeholder="Searching bins..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-12 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 outline-none focus:ring-2 focus:ring-emerald-600 dark:bg-zinc-800 dark:border-zinc-700 dark:text-slate-100"
              />
            </div>

            {/* Filter Toggle */}
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className="h-12 w-full inline-flex items-center justify-start gap-2 rounded-lg border border-slate-300 bg-white px-4 hover:bg-slate-50 dark:bg-zinc-800 dark:border-zinc-700 dark:text-slate-100"
            >
              <FilterIcon className="h-4 w-4" />
              <span>Filter</span>
            </button>

            {/* Filters */}
            {showFilters && (
              <div className="rounded-lg border border-slate-200 bg-white p-4 dark:bg-zinc-800 dark:border-zinc-700">
                <div className="text-sm font-semibold mb-2 dark:text-slate-100">
                  Types
                </div>
                <div className="flex flex-wrap gap-2">
                  {filterOptions.map((t) => {
                    const active = selectedFilters.includes(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => toggleFilter(t)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                          active
                            ? "border-emerald-500 bg-emerald-100 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-700 dark:text-emerald-100"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-600 dark:bg-emerald-900 dark:text-emerald-300 dark:hover:bg-emerald-800"
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Scrollable bin list */}
            <div className="flex-1 overflow-y-auto scrollbar-custom px-1">
              <h3 className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 mb-2">
                List of Locations
              </h3>

              {isBinsLoading && (
                <p className="text-xs text-slate-500 italic dark:text-slate-400">
                  Loading…
                </p>
              )}
              {isBinsError && (
                <p className="text-xs text-red-600 italic">
                  Failed to load bins
                </p>
              )}
              {!isBinsLoading && !isBinsError && filtered.length === 0 && (
                <p className="text-xs text-slate-500 italic dark:text-slate-400">
                  No bins match your filters.
                </p>
              )}

              {!isBinsLoading &&
                !isBinsError &&
                filtered.map((location, i) => (
                  <div
                    key={i}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-white p-4 mb-2 transition hover:border-emerald-400 dark:bg-zinc-800 dark:border-zinc-700"
                  >
                    <h4 className="font-semibold text-slate-700 dark:text-slate-100">
                      {location.name}
                    </h4>

                    <div className="mt-2 flex flex-wrap gap-2">
                      {location.waste_types.map((type: string) => (
                        <span
                          key={type}
                          className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs text-emerald-700 dark:border-emerald-700 dark:bg-emerald-800 dark:text-emerald-300"
                        >
                          {type}
                        </span>
                      ))}
                    </div>

                    <p className="mt-2 flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300">
                      <NavigationIcon className="h-4 w-4" />
                      {location.dist_meters} m
                    </p>

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {location.name}
                    </p>
                  </div>
                ))}
            </div>
          </aside>

          {/* Right Panel – Map */}
          <section className="lg:col-span-2">
            <div className="relative h-[600px] w-full overflow-hidden rounded-xl border-2 border-slate-200 bg-white">
              <p className="absolute top-2 left-1/2 -translate-x-1/2 z-[1000] bg-white/80 text-slate-700 text-sm px-3 py-1 rounded-full shadow-sm">
                Double-click on the map to move your location marker
              </p>
              <MapView
                locations={filtered}
                userPosition={userPosition}
                onUserLocationChange={(newPos) => setUserPosition(newPos)}
              />
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

/* --- Inline Icons --- */
function SearchIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <circle cx="11" cy="11" r="7" strokeWidth="2" />
      <path d="m20 20-3.5-3.5" strokeWidth="2" />
    </svg>
  );
}
function FilterIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M3 5h18M6 12h12M10 19h4" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function NavigationIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M12 2v20M2 12h20" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
