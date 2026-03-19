import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchUserRecycleLogCards } from "../queries/recyclingLogs";
import type { RecyclingLogCardsResponse } from "../types";

export function usePaginatedRecycleLogs(initialLogs: RecyclingLogCardsResponse, pageSize = 5) {
  return useInfiniteQuery({
    queryKey: ["recycleLogs"],
    queryFn: ({ pageParam = 0 }) => fetchUserRecycleLogCards(pageParam, pageSize),
    getNextPageParam: (lastPage, allPages) =>{
      return lastPage.has_more ? allPages.length : undefined
    },
    initialPageParam: 0,
    initialData: {
      pageParams: [0],
      pages: [initialLogs],
    },
  });
}
