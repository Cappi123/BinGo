import { useQuery } from "@tanstack/react-query";
import type { BingoCardPayload } from "../types";
import { bingoCardQuery } from "../queries/bingo";

export function useBingoCard(initialData?: BingoCardPayload) {
  return useQuery<BingoCardPayload | null>({ 
    ...bingoCardQuery(),
    initialData: initialData ?? null,
  });
}
