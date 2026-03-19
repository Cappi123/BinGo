import type { RecyclingLogCardContent, RecyclingLogEntry } from "../lib/types";

interface RecyclingLogListProps {
  allLogs: RecyclingLogCardContent[];
  hasNextPage: boolean | undefined;
  fetchNextPage: () => void;
  isFetchingNextPage: boolean;
  isLoading: boolean;
  error: unknown;
}

export default function RecyclingLogList({ allLogs, hasNextPage, fetchNextPage, isFetchingNextPage, isLoading, error }: RecyclingLogListProps) {

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-slate-600">
        Loading recycling logs...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-600">
        Error loading logs: {(error as Error).message}
      </div>
    );
  }

  if (allLogs.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-slate-600">
        No recycling logs yet. Click “Log Activity” to add your first entry.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {allLogs.map((card) => {
        let entries: RecyclingLogEntry[] = [];
        if (Array.isArray(card?.entries)) {
          entries = card.entries as RecyclingLogEntry[];
        } else if (typeof card.entries === "string") {
          try {
            entries = JSON.parse(card.entries) as RecyclingLogEntry[];
          } catch {
            entries = [];
          }
        }

        return (
          <div
            key={card.log_id}
            className="rounded-xl border border-slate-200 bg-white p-4 flex items-start gap-3 dark:bg-zinc-800"
          >
            <div className="text-3xl leading-none">🪙</div>

            <div className="flex-1">
              <div className="font-semibold">
                {new Date(card.day_local).toLocaleDateString("en-SG", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </div>

              <div className="mt-1 flex flex-wrap gap-2 text-sm text-slate-700 dark:text-white">
                {entries.map((e) => (
                  <span key={e.waste_type_id}>
                    {e.quantity}×{e.waste_type_name}
                  </span>
                ))}
              </div>

              <div className="mt-1 text-sm text-slate-600 flex items-center gap-1 dark:text-white">
                📍 {card.bin_name}
              </div>
            </div>

            <div className="text-right">
              <div className="text-amber-500 font-semibold">
                +{card.total_points} pts
              </div>
            </div>
          </div>
        );
      })}

      {hasNextPage && (
        <button
          onClick={fetchNextPage}
          disabled={isFetchingNextPage}
          className="w-full mt-3 rounded-lg bg-emerald-600 text-white py-2 font-semibold hover:bg-emerald-700 disabled:bg-emerald-400"
        >
          {isFetchingNextPage ? "Loading..." : "Load More"}
        </button>
      )}
    </div>
  );
}
