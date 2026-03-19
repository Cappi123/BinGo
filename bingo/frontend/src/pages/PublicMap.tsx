import React, { useState, useMemo, useEffect } from "react";
import AppShell from "../components/AppShell";
import MapView from "../components/MapView";
import type { LatLng } from "../lib/geo";
import { fetchBinSuggestions } from "../lib/queries/bins";
import { searchBinsByName } from "../lib/queries/bins";
import { useUserLocation } from "../lib/hooks/userLocation";
import { useBinsInBounds } from "../lib/hooks";
import type { BinsBboxArgs } from "../lib/types";

export default function PublicMap(): React.ReactElement {
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [filterOptions, setFilterOptions] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mapCenter, setMapCenter] = useState<LatLng | null>(null);
  const { userLoc, denied} = useUserLocation();
  const [mapBounds, setMapBounds] = useState<BinsBboxArgs | null>(null);
  const {
    data: bins,
    isLoading: isBinsLoading,
    isError: isBinsError,
  } = useBinsInBounds(mapBounds, userLoc);
  const [map, setMap] = useState<L.Map | null>(null);

  // set map center to user location when available
  useEffect(() => {
    if (userLoc) {
      setMapCenter(userLoc);
    }
  }, [userLoc]);

  async function handleQueryChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    setQuery(value);

    if (value.length > 1) {
      const data = await fetchBinSuggestions(value);
      setSuggestions(data);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }

  function handleSuggestionClick(chosen: any) {
    setShowSuggestions(false);
    setSuggestions([]);
    setQuery(chosen.name);
    if (chosen.latitude && chosen.longitude) {
      if (map) {
        map.setView([chosen.latitude, chosen.longitude], 15, { animate: true });
      }
      setMapCenter({ lat: chosen.latitude, lng: chosen.longitude });
    }
  }

  useEffect(() => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    const delay = setTimeout(async () => {
      const results = await searchBinsByName(query);
      setSuggestions(results);
    }, 300); // debounce for smoother typing

    return () => clearTimeout(delay);
  }, [query]);

  // Disable scrolling
  useEffect(() => {
    window.scrollTo(0, 0);

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        document.body.style.overflow = "hidden"; // disable on desktop
      } else {
        document.body.style.overflow = "auto"; // allow on mobile
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize(); // call once on mount

    return () => {
      window.removeEventListener("resize", handleResize);
      document.body.style.overflow = "auto"; // reset on unmount
    };
  }, []);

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

  const toggleFilter = (type: string) => {
    setSelectedFilters((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const filtered = useMemo(() => {
    let results = bins || [];

    if (selectedFilters.length > 0) {
      results = results.filter((l: any) =>
        (l.waste_types ?? []).some((t: string) => selectedFilters.includes(t))
      );
    }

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
            <p className="text-sm">Find recycling bins near you</p>
          </header>
        </div>

        {/* Grid Layout */}
        <div className="grid lg:grid-cols-3 gap-6 px-4 lg:px-8">
          {/* Left Panel */}
          <aside className="lg:col-span-1 flex flex-col gap-4 h-[600px]">
            {/* Search */}
            <div className="relative">
              <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search locations..."
                  value={query}
                  onChange={handleQueryChange}
                  className="h-12 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 outline-none focus:ring-2 focus:ring-emerald-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100
                             dark:placeholder-slate-400"
                />

                {showSuggestions && suggestions.length > 0 && (
                  <ul className="absolute z-10 mt-1 w-full rounded-lg bg-white shadow-lg border border-slate-200">
                    {suggestions.map((s) => (
                      <li
                        key={s.id}
                        onClick={() => handleSuggestionClick(s)}
                        className="cursor-pointer px-4 py-2 hover:bg-emerald-50 text-sm text-slate-700"
                      >
                        {s.name ||
                          s.address_building_name ||
                          s.address_street_name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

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
                  <a href={`https://www.google.com/maps/search/?api=1&query=${location.lat},${location.long}`} target="_blank" rel="noopener noreferrer" key={i}>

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

                    {/* Only show distance if it exists */}
                    {userLoc && !denied && location.dist_meters != null ? (
                      <p className="m-2 flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300">
                        <NavigationIcon className="h-4 w-4" />
                        {Math.round(location.dist_meters)} m
                      </p>
                    ): <div className="mt-2"></div>}

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {location.name}
                    </p>
                  </div>
                  </a>
                ))}
            </div>
          </aside>

          {/* Right Panel – Map */}
          <section className="lg:col-span-2">
            <div className="relative h-[600px] w-full overflow-hidden rounded-xl border-2 border-slate-200 bg-white">
              <MapView
                setRef={setMap}
                center={mapCenter}
                selectedFilters={selectedFilters}
                userPosition={userLoc}
                onDropPin={(newPos) => setMapCenter(newPos)}
                onBoundsChange={setMapBounds}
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
