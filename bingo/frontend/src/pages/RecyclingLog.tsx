import React, { useMemo, useState, useEffect } from "react";
import AppShell from "../components/AppShell";
import { useLoaderData, useNavigate } from "react-router-dom";
import {
  DEFAULT_BIN,
  LS_KEYS,
  type LatLng,
  distanceMeters,
  writeLS,
} from "../lib/geo";
import BinPicker from "../components/BinPicker";
import type { NearbyBin } from "../lib/types";
import CONSTANTS from "../lib/constants";
import RecyclingLogList from "../components/RecyclingLogList";
import { useNearbyBins, usePaginatedRecycleLogs } from "../lib/hooks";
import type { recyclingLogLoader } from "../lib/loaders";
import RecyclingLogHeader from "../components/RecyclingLogHeader";

function daysOfMonth(date = new Date()) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const lastDay = new Date(year, month + 1, 0).getDate();

  return Array.from({ length: lastDay }, (_, i) => {
    const d = new Date(year, month, i + 1);
    // Normalize to midnight local time
    d.setHours(0, 0, 0, 0);
    return d;
  });
}

export default function RecyclingLog(): React.ReactElement {
  const nav = useNavigate();
  const [today] = useState(new Date());
  const [chosen, setChosen] = useState<NearbyBin | null>(null);
  const [userLoc, setUserLoc] = useState<LatLng | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [geoErr, setGeoErr] = useState<string | null>(null);
  const [isVerifyingLocation, setIsVerifyingLocation] = useState(false);

  // prefetched logs
  const { initialLogs, initialMonthlyCounts, pageSize } =
    useLoaderData<typeof recyclingLogLoader>();

  console.log("Initial monthly counts:", initialMonthlyCounts);

  const {
    data: logs,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: logsLoading,
    error: logsError,
  } = usePaginatedRecycleLogs(initialLogs, pageSize);
  const allLogs = logs?.pages.flatMap((p) => p.items ?? []) ?? [];

  // map monthly counts by date for easy lookup
  const byDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const count of initialMonthlyCounts) {
      map.set(count.day_local, count.total_items);
    }
    return map;
  }, [initialMonthlyCounts]);

  // load nearby bins
  const {
    data: bins,
    isLoading: binsLoading,
    isError: binsError,
  } = useNearbyBins(userLoc, CONSTANTS.MAX_DISTANCE_M);

  // set chosen bin from session storage
  useEffect(() => {
    if (chosen) return;
    const raw = sessionStorage.getItem("lastSelectedBin");
    if (!raw) return;
    try {
      setChosen(JSON.parse(raw));
    } catch {}
  }, [chosen]);

  // set default chosen bin when bins load
  useEffect(() => {
    if (!bins || bins.length === 0) return;
    if (chosen) return;

    const firstBin = bins[0];
    setChosen(firstBin);
    sessionStorage.setItem("lastSelectedBin", JSON.stringify(firstBin));
  }, [bins, chosen]);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      (err) => {
        console.error("Failed to get user location:", err);
        setGeoErr("Failed to get user location");
      },
      { enableHighAccuracy: false, maximumAge: 150_000 }
    );
  }, []);

  async function handleCheckLocation() {
    setIsVerifyingLocation(true);
    if (!chosen) {
      alert("Please select a bin first.");
      setIsVerifyingLocation(false);
      return;
    }
    // // Try to get current location in case user moved after loading the page
    // const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
    //   if (!navigator.geolocation) return reject(new Error("No geolocation."));
    //   navigator.geolocation.getCurrentPosition(resolve, reject, {
    //     enableHighAccuracy: false,
    //     timeout: 10000,
    //   });
    // })
    //   .then((position) => {
    //     return position;
    //   })
    //   .catch((err) => {
    //     console.error("Error getting location:", err);
    //     setIsVerifyingLocation(false);
    //     alert("Unable to verify your location. Please try again.");
    //     throw err;
    //   });

    const chosenCoords = {
      lat: chosen?.lat ?? DEFAULT_BIN.coords.lat,
      lng: chosen?.long ?? DEFAULT_BIN.coords.lng,
    };

    if (!userLoc) {
      alert(
        "Unable to determine your location. Please enable location services."
      );
      setIsVerifyingLocation(false);
      return;
    }

    const dist = distanceMeters(userLoc, chosenCoords);
    if (dist > CONSTANTS.MAX_DISTANCE_M) {
      alert("You are too far from the bin. Move closer (< 10 m) to log."); // required error【turn1file7†L92-L105】
      setIsVerifyingLocation(false);
      return;
    }

    // Remember which bin we validated for autofill on form
    writeLS(LS_KEYS.lastValidatedBin, chosen);
    setIsVerifyingLocation(false);
    nav("/me/recycling-log/new");
  }

  const monthDays = daysOfMonth(today);

  return (
    <AppShell>
      <div className="flex flex-col lg:flex-row gap-5 lg:gap-10 lg:px-20 px-6">
        <div className="lg:hidden flex items-center mt-4 justify-between flex-wrap">
          <RecyclingLogHeader
            setPickerOpen={setPickerOpen}
            handleCheckLocation={handleCheckLocation}
            isVerifyingLocation={isVerifyingLocation}
            chosen={chosen}
          />
        </div>

        {/* Calendar */}
        <div className="w-full lg:mt-6 lg:w-2/3 flex flex-col items-center lg:items-start">
          <h1 className="text-2xl font-bold text-center lg:text-left text-slate-900 dark:text-white pb-5">
            {today.toLocaleDateString("default", { month: "long" })}{" "}
            {today.getFullYear()}
          </h1>

          <div className="w-full rounded-2xl border border-slate-200 bg-white dark:bg-zinc-800 dark:border-white p-4">
            {/* Weekdays */}
            <div className="grid grid-cols-7 gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="text-center">
                  {d}
                </div>
              ))}
            </div>

            {/* Days */}
            <div className="mt-2 grid grid-cols-7 gap-2">
              {monthDays.map((d, i) => {
                if (!d) return <div key={i} />;

                // Format the date as YYYY-MM-DD in local time
                const yyyy = d.getFullYear();
                const mm = String(d.getMonth() + 1).padStart(2, "0");
                const dd = String(d.getDate()).padStart(2, "0");
                const dayKey = `${yyyy}-${mm}-${dd}`;

                const count = byDate.get(dayKey) || 0;
                const hasCount = byDate.has(dayKey);

                return (
                  <div
                    key={i}
                    className="aspect-square rounded-lg border border-slate-200 dark:border-slate-500 flex items-center justify-center"
                  >
                    <div className="text-center">
                      <div className="text-sm text-slate-700 dark:text-slate-100">
                        {d.getDate()}
                      </div>

                      <div
                        className={`mb-1 lg:mt-3 text-[10px] min-w-[1rem] min-h-[1rem] border text-center rounded-full
              ${
                hasCount
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900 dark:text-emerald-400 dark:border-emerald-700"
                  : "border-transparent text-transparent"
              }`}
                      >
                        {count}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="w-full lg:w-1/3 mt-6">
          <div className="hidden lg:block flex items-center justify-between flex-wrap">
            <RecyclingLogHeader
              setPickerOpen={setPickerOpen}
              handleCheckLocation={handleCheckLocation}
              isVerifyingLocation={isVerifyingLocation}
              chosen={chosen}
            />
          </div>
          {/* History */}
          <h2 className="text-lg font-semibold my-3 dark:text-white">
            History
          </h2>
          <RecyclingLogList
            allLogs={allLogs}
            hasNextPage={hasNextPage}
            fetchNextPage={fetchNextPage}
            isFetchingNextPage={isFetchingNextPage}
            isLoading={logsLoading}
            error={logsError}
          />
        </div>

        <BinPicker
          open={pickerOpen}
          onClose={() => setPickerOpen(false)}
          onSelect={(bin) => {
            setChosen(bin);
            sessionStorage.setItem("lastSelectedBin", JSON.stringify(bin));
            setPickerOpen(false);
          }}
          geoErr={geoErr}
          bins={bins ?? []}
          loading={binsLoading}
          error={binsError ? "Failed to load nearby bins" : null}
        />
      </div>
    </AppShell>
  );
}
