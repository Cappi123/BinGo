import React, { useMemo, useState } from "react";
import { getWasteIcon } from "../lib/iconMappers";
import type { WasteType, RecyclingLogEntryFE } from "../lib/types";

type Props = {
  types: WasteType[];
  onSubmit: (entries: RecyclingLogEntryFE[]) => void;
  busy?: boolean;
};

export default function RecyclingEntryForm({ types, onSubmit, busy }: Props): React.ReactElement {
  const [quantities, setQuantities] = useState<Record<number, number>>({});

  function setQuantity(id: number, n: number) {
    setQuantities((prev) => {
      const next = Math.max(0, Math.floor(Number.isFinite(n) ? n : 0));
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  }

  function inc(id: number) { setQuantity(id, (quantities[id] ?? 0) + 1); }
  function dec(id: number) { setQuantity(id, (quantities[id] ?? 0) - 1); }

  const entries = useMemo(
    () => Object.entries(quantities).map(([id, quantity]) => ({ waste_type_id: parseInt(id), quantity })).filter(i => i.quantity > 0),
    [quantities]
  );

  const canSubmit = entries.length > 0 && !busy;

  return (
    <div className="flex flex-col items-center">
      {/* Grid of waste types */}
      <div className="w-full grid grid-cols-2 gap-3 md:grid-cols-3">
        {types.map((t) => {
          const c = quantities[t.id] ?? 0;
          return (
            <div key={t.id} className={`rounded-xl border p-3 flex flex-col bg-white dark:bg-zinc-700 items-center gap-2 
                ${c > 0 ? "border-teal-500 ring-2 ring-teal-200" : "border-slate-200"}`}>
              <img src={getWasteIcon(t.name)} alt={t.name} className="h-20 w-auto lg:h-[8rem]" />
              <div className="text-xs text-slate-700 dark:text-white text-center line-clamp-2 font-semibold">{t.name}</div>

              <div className="mt-1 flex items-center gap-1">
                <button
                  onClick={() => dec(t.id)}
                  className="h-8 w-8 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 dark:bg-white"
                  aria-label={`decrease ${t.name}`}
                >-</button>

                <input
                  inputMode="numeric"
                  pattern="[0-9]*"
                  min={0}
                  value={c}
                  onChange={(e) => setQuantity(t.id, Number(e.target.value))}
                  className="w-12 text-center bg-white text-slate-800 dark:bg-slate-100 rounded-md border border-slate-300 px-2 py-1"
                />

                <button
                  onClick={() => inc(t.id)}
                  className="h-8 w-8 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 dark:bg-white"
                  aria-label={`increase ${t.name}`}
                >+</button>
              </div>

              <div className="mt-1 h-2 flex items-center justify-center">
                {c > 0 && (
                  <button
                  onClick={() => setQuantity(t.id, 0)}
                  className="text-[11px] text-slate-500 hover:text-slate-700 dark:text-white hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Submit */}
      <div className="mt-5">
        <button
          disabled={!canSubmit}
          onClick={() => onSubmit(entries)}
          className={`rounded-lg px-4 py-2.5 font-semibold
            ${canSubmit ? "bg-emerald-600 text-white hover:bg-emerald-700"
                         : "bg-slate-200 text-slate-500 cursor-not-allowed"}`}
        >
          {busy ? "Submitting…" : "Submit Log"}
        </button>
      </div>
    </div>
  );
}
