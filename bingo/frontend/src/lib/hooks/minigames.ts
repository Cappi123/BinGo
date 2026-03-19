import { useMutation } from "@tanstack/react-query";
import type { MinigameSessionInsert } from "../types";
import { createMinigameSession } from "../queries";

export function useInsertMinigameSession() {
  return useMutation({
    mutationFn: async (newSession: MinigameSessionInsert) => createMinigameSession(newSession),
    onSuccess: (data) => {
      console.log('Inserted:', data);
    },
  });
}
