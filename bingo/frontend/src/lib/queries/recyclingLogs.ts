import supabase from "../../supabaseClient";
import type { RecyclingLogCardsResponse, MonthlyRecyclingCount } from "../types";

export async function fetchUserRecycleLogCards(
  page: number, 
  pageSize = 10, 
  tz = "Asia/Singapore" 
): Promise<RecyclingLogCardsResponse> {
  const { data, error } = await supabase.rpc("user_recycle_log_cards", {
    p_limit: pageSize,
    p_offset: page * pageSize,
    p_tz: tz,
  });

  if (error) throw error;
  return data ?? [];
}

export async function fetchUserMonthlyRecycleCounts(y: number, m: number): Promise<MonthlyRecyclingCount[]> {
  const { data, error } = await supabase.rpc("monthly_recycle_day_counts",
    {
    p_year: y,
    p_month: m,
    p_tz: "Asia/Singapore",
  });
  
  if (error) throw error;
  return data ?? [];
}
