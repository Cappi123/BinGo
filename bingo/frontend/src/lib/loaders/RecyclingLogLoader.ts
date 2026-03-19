import supabase from "../../supabaseClient";
import { queryClient } from "../QueryProvider";

export async function recyclingLogLoader() {
  const pageSize = 5;
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const { data: logsData, error: logsError } = await supabase.rpc("user_recycle_log_cards", {
    p_limit: pageSize,
    p_offset: 0,
    p_tz: "Asia/Singapore",
  });

  if (logsError) {
    console.error("Failed to fetch recycling logs:", logsError);
  }

  const { data: countsData, error: countsError } = await supabase.rpc("monthly_recycle_day_counts", {
    p_year: year,
    p_month: month,
    p_tz: "Asia/Singapore",
  });

  if (countsError) {
    console.error("Failed to fetch monthly recycling counts:", countsError);
  }

  queryClient.setQueryData(["recycleLogs"], {
    pageParams: [0],
    pages: [logsData ?? []],
  });
  queryClient.setQueryData(["monthlyRecyclingCounts", year, month], countsData ?? []);

  return { initialLogs: logsData ?? [], pageSize: pageSize, initialMonthlyCounts: countsData ?? [] };
}
