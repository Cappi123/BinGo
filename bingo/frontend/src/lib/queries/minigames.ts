import supabase from "../../supabaseClient";
import type { MinigameSessionInsert } from "../types";

export async function createMinigameSession(sessionData: MinigameSessionInsert): Promise<void> {
  console.log(sessionData);
  const { error } = await supabase
    .from("minigame_sessions")
    .insert([sessionData]);

  if (error) {
    console.error("Error creating minigame session:", error);
  }
}
