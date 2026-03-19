// frontend/src/pages/Leaderboard.tsx
import React, { useEffect, useState } from "react";
import { useAuth } from "../lib/AuthContext";
import { useLeaderboardEntries, useLeaderboardRealtime } from "../lib/hooks";
import type { Timeframe } from "../lib/types";
import AppShell from "../components/AppShell";
import { useLoaderData, useParams } from "react-router-dom";
import type { leaderboardLoader } from "../lib/loaders";
import { useUserLeaderboardEntry } from "../lib/hooks";

export default function Leaderboard(): React.ReactElement {
  const initialData = useLoaderData() as Awaited<
    ReturnType<ReturnType<typeof leaderboardLoader>>
  >
  const params = useParams<{ timeframe: Timeframe }>();
  const auth = useAuth() as { user?: { id?: string, user_metadata?: { email?: string } } } | undefined;
  const userId = auth?.user?.id;
  const [timeframe, setTimeframe] = useState<Timeframe>(params?.timeframe || 'monthly');
  const [showMeSeparately, setShowMeSeparately] = useState<boolean>(false);

  useLeaderboardRealtime();

  const {
    data: leaderboard,
    isLoading,
    isError,
    error,
  } = useLeaderboardEntries(timeframe, initialData ?? []);

  const {
    data: myEntry,
  } = useUserLeaderboardEntry(userId ?? '', timeframe);

  if (isLoading) {
    return (
      <AppShell>
        <div className="p-8 text-center">
          <p>Loading leaderboard...</p>
        </div>
      </AppShell>
    );
  }

  if (isError) {
    return (
      <AppShell>
        <div className="p-8 text-center text-red-600">
          <p>Error loading leaderboard: {error?.message}</p>
        </div>
      </AppShell>
    );
  }

  const top15 = leaderboard || [];

  useEffect(() => {
    if (myEntry) {
      const isInTop15 = top15.some((entry) => entry.user_id === userId);
      setShowMeSeparately(!isInTop15);
    } else {
      setShowMeSeparately(false);
    }
  }, [myEntry, top15, userId]);

  return (
    <AppShell>
      <div className="p-6 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
            Leaderboard
          </h1>
          <p className="text-sm text-slate-600 dark:text-white">Compare your points with the community</p>
        </div>

        {/* Timeframe Selector */}
        <div className="flex gap-2 mb-6">
          {(['monthly', 'yearly', 'alltime'] as Timeframe[]).map((p) => (
            <button
              key={p}
              onClick={() => {
                setTimeframe(p);
              }}
              className={`px-4 py-2 text-sm rounded-lg capitalize transition-colors ${p === timeframe
                  ? 'bg-emerald-600 text-white dark:bg-zinc-900 dark:text-white'
                  : 'bg-white hover:bg-slate-50 border border-emerald-600 text-emerald-700 dark:bg-zinc-800 dark:border-white dark:text-white'
                }`}
            >
              {p === 'alltime' ? 'All-time' : p}
            </button>
          ))}
        </div>

        {/* Leaderboard Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                  Rank
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                  User
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">
                  Points
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {top15.map((entry) => {
                const isCurrentUser = entry.user_id === userId;
                return (
                  <tr
                    key={entry.user_id}
                    className={`${isCurrentUser ? 'bg-emerald-50' : 'hover:bg-slate-50'
                      }`}
                  >
                    <td className="px-4 py-3 text-sm font-medium text-slate-700">
                      {entry.rank}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={
                          isCurrentUser
                            ? 'font-semibold text-emerald-700'
                            : 'text-slate-700'
                        }
                      >
                        {entry.username}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-right font-medium text-slate-700">
                      {entry.total_points}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Show current user's rank separately if not in top 15 */}
        {showMeSeparately && myEntry && (
          <tbody className="divide-y divide-slate-100">
            <tr key={myEntry.user_id}>
              <td className="px-4 py-3 text-sm font-medium text-slate-700">
                {myEntry.rank}
              </td>
              <td className="px-4 py-3 text-sm">
                <span className="font-semibold text-emerald-700">
                  {myEntry.username}
                </span>
              </td>
              <td className="px-4 py-3 text-sm text-right font-medium text-slate-700">
                {myEntry.total_points}
              </td>
            </tr>
          </tbody>
        )}
      </div>
    </AppShell>
  );
}