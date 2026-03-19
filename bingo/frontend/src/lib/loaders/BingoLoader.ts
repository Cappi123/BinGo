import type { QueryClient } from "@tanstack/react-query";
import type { BingoCardPayload } from "../types";
import { bingoCardQuery } from "../queries";

export const bingoLoader = (queryClient: QueryClient) => {
  return async (): Promise<BingoCardPayload> => {
    const query = bingoCardQuery();

    return (
      queryClient.getQueryData(query.queryKey) ??
      (await queryClient.fetchQuery(query))
    );
  };
}