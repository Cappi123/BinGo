import supabase from "../../supabaseClient";
import type { BingoCardPayload } from "../types";

export async function fetchUserBingoCard(): Promise<BingoCardPayload | null> {
  const { data, error } = await supabase
    .rpc("get_active_bingo_card");

  if (error) {
    console.error("Error fetching user bingo card:", error);
    return null;
  }
  return data ?? null;
}

export const bingoCardQuery = () => ({
  queryKey: ["bingoCard"],
  queryFn: fetchUserBingoCard,
});
