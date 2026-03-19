// src/components/BinPicker.tsx
import React from "react";
import type { NearbyBin, NearbyBins } from "../lib/types";

type Props = {
  open: boolean;
  onClose: () => void;
  onSelect: (bin: NearbyBin) => void;
  geoErr: string | null;
  bins: NearbyBins | null;
  loading?: boolean;
  error?: string | null;
};

export default function BinPicker({ open, onClose, onSelect, geoErr, bins, loading, error }: Props): React.ReactElement | null {
  const safeBins: NearbyBins = bins ?? []; // because bins might be null during fetch
  function badgeClass(name: string) {
    // very light heuristic theming; fall back to neutral
    const n = name.toLowerCase();
    if (/(plastic|pet)/.test(n)) return "rounded-full border border-cyan-700 bg-cyan-900/30 px-2 py-[2px] text-[10px] text-cyan-200";
    if (/paper|carton/.test(n)) return "rounded-full border border-sky-700 bg-sky-900/30 px-2 py-[2px] text-[10px] text-sky-200";
    if (/glass/.test(n))       return "rounded-full border border-lime-700 bg-lime-900/30 px-2 py-[2px] text-[10px] text-lime-200";
    if (/metal|alum/.test(n))  return "rounded-full border border-amber-700 bg-amber-900/30 px-2 py-[2px] text-[10px] text-amber-200";
    if (/e-?waste|batteries|ict/.test(n)) return "rounded-full border border-fuchsia-700 bg-fuchsia-900/30 px-2 py-[2px] text-[10px] text-fuchsia-200";
    if (/lamp/.test(n)) return "rounded-full border border-yellow-700 bg-yellow-900/30 px-2 py-[2px] text-[10px] text-yellow-200";
    return "rounded-full border border-slate-700 bg-slate-800/60 px-2 py-[2px] text-[10px] text-slate-300";
  }
  
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />

      {/* Dialog */}
      <div className="relative z-10 w-[92vw] max-w-md rounded-2xl bg-slate-900 text-slate-100 shadow-2xl border border-slate-700">
        {/* Header */}
        <div className="p-4 border-b border-slate-800">
          <div className="flex items-center justify-between">
            <h3 className="text-base md:text-lg font-semibold">Choose a Bin</h3>
            <button
              onClick={onClose}
              aria-label="Close"
              className="text-slate-400 hover:text-slate-200 transition rounded-full p-1 hover:bg-slate-800"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* List */}
        <div className="max-h-72 overflow-auto p-1">
          {loading ? (
            <div className="p-4 text-sm text-slate-300">Loading nearby bins...</div>
          ) : geoErr || error ? (
            <div className="p-4 text-sm text-rose-400">Error: {geoErr || error}</div>
          ) : !loading && bins && safeBins.length === 0 ? (
            <div className="p-4 text-sm text-slate-300">You are not close to any bins, please refer to the map.</div>
          ) : (
            <ul className="divide-y divide-slate-800">
              {safeBins.map((b) => (
                <li key={b.id as string} className="flex items-center justify-between p-3 hover:bg-slate-850 hover:bg-slate-800/60">
                  <div className="min-w-0">
                    <div className="font-medium text-sm truncate">{b.name}</div>
                    <div className="text-[11px] text-slate-400 mt-1 mb-1 ml-0">
                      {(b.waste_types?.length ?? 0) > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {b.waste_types.slice(0, 4).map((wt, i) => (
                            <span
                              key={b.waste_type_ids?.[i] ?? `${b.id}-wt-${i}`}
                              data-waste-id={b.waste_type_ids?.[i]}
                              className={badgeClass(wt)}
                            >
                              {wt}
                            </span>
                          ))}
                          {b.waste_types.length > 4 && (
                            <span className="rounded-full border border-slate-700 bg-slate-800/60 px-2 py-[2px] text-[10px] text-slate-300">
                              +{b.waste_types.length - 4} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-300">{Math.round(b.dist_meters)} m away</span>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      onSelect(b)
                    }
                    className="shrink-0 rounded-md bg-emerald-600 text-white px-3 py-1.5 text-xs font-semibold hover:bg-emerald-700"
                  >
                    Select
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
