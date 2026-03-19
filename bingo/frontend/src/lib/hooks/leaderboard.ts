import { useQuery } from '@tanstack/react-query';
import { leaderboardQuery, subscribeToLeaderboardUpdates, userLeaderboardEntryQuery } from '../queries/leaderboard';
import type { LeaderboardEntry, Timeframe } from '../types';
import constants from '../constants';
import { useEffect } from 'react';
import { queryClient } from '../QueryProvider';
import supabase from '../../supabaseClient';


export function useLeaderboardEntries(
  timeframe: Timeframe,
  initialData: LeaderboardEntry[],
  page = 0,
  pageSize = constants.LEADERBOARD_PAGE_SIZE,
): ReturnType<typeof useQuery<LeaderboardEntry[] | null, Error>> {
  return useQuery({
    ...leaderboardQuery(timeframe, page, pageSize),
    initialData
  });
}

export function useUserLeaderboardEntry(
  userId: string,
  timeframe: Timeframe
): ReturnType<typeof useQuery<LeaderboardEntry | null, Error>> {
  return useQuery<LeaderboardEntry | null, Error>(userLeaderboardEntryQuery(userId, timeframe));
}

export function useLeaderboardRealtime() {
  useEffect(() => {
    // Subscribe to changes on points_history table
    const subscription = subscribeToLeaderboardUpdates(() => {
      const queryCacheKeys = queryClient
        .getQueryCache()
        .getAll()
        .map(q => q.queryKey)

      console.log(queryCacheKeys)
      // Invalidate and refetch leaderboard data when an update is received
      queryClient.invalidateQueries({ queryKey: ['leaderboardEntries'], refetchType: 'active' });
      queryClient.refetchQueries({
        queryKey: ['leaderboardEntries'],
      });
    });

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [queryClient]);
}

