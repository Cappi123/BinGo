import supabase from '../../supabaseClient';
import constants from '../constants';
import type { LeaderboardEntry, Timeframe } from '../types';

export async function fetchLeaderboardEntries(
  timeframe: Timeframe,
  page: number = 0,
  pageSize = constants.LEADERBOARD_PAGE_SIZE
): Promise<LeaderboardEntry[]> {
  const { data, error } = await supabase
    .from(constants.LEADERBOARD_TABLE_MAP[timeframe])
    .select('rank, total_points, user_id, username')
    .order('rank', { ascending: true })
    .range(page * pageSize, (page + 1) * pageSize - 1);

  if (error) {
    console.error('Error fetching leaderboard entries:', error);
    return [];
  }

  return data ?? [];
}

export const leaderboardQuery = (
  timeframe: Timeframe,
  page = 0,
  pageSize = constants.LEADERBOARD_PAGE_SIZE
) => ({
  queryKey: ['leaderboardEntries', timeframe, page, pageSize],
  queryFn: () => fetchLeaderboardEntries(timeframe, page, pageSize),
});

export async function fetchUserLeaderboardEntry(
  userId: string,
  timeframe: Timeframe
): Promise<LeaderboardEntry | null> {
  const { data, error } = await supabase
    .from(constants.LEADERBOARD_TABLE_MAP[timeframe])
    .select('rank, total_points, user_id, username')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching user leaderboard entry:', error);
    return null;
  }
  return data ?? null;
}

export const userLeaderboardEntryQuery = (
  userId: string,
  timeframe: Timeframe
) => ({
  queryKey: ['userLeaderboardEntry', userId, timeframe],
  queryFn: () => fetchUserLeaderboardEntry(userId, timeframe),
  enabled: !!userId,
});

export function subscribeToLeaderboardUpdates(
  onUpdate: (payload: any) => void
) {
  const subscription = supabase
    .channel('leaderboard-updates')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'points_history'
      },
      (payload) => {
        console.log('Leaderboard update received:', payload);
        onUpdate(payload);
      }
    )
    .subscribe();
  return subscription;
}
