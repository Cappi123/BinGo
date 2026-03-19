import type { QueryClient } from "@tanstack/react-query";
import type { LeaderboardEntry, Timeframe } from "../types";
import { leaderboardQuery } from "../queries";
import type { LoaderFunctionArgs } from "react-router-dom";

export const leaderboardLoader = (queryClient: QueryClient) => {
  return async ({ params }: LoaderFunctionArgs): Promise<LeaderboardEntry[]> => {
    const timeframe = params?.timeframe as Timeframe || 'monthly';
    const query = leaderboardQuery(timeframe, 0);

    return (
      queryClient.getQueryData(query.queryKey) ??
      (await queryClient.fetchQuery(query))
    );
  };
};
