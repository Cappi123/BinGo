import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { UseMutationResult } from "@tanstack/react-query";
import { fetchEventsPaginated, fetchEventById, registerForEvent, deregisterForEvent } from "../queries/events";
import type { EventEntry, EventRegistration } from "../types";
import { useAuth } from "../../lib/AuthContext";

export function usePaginatedEvents(initialEvents: EventEntry[], pageSize = 10) {
  return useInfiniteQuery({
    queryKey: ["events"],
    queryFn: ({ pageParam = 0 }) => fetchEventsPaginated(pageParam, pageSize),
    getNextPageParam: (lastPage, allPages) => lastPage.has_more ? allPages.length : undefined,
    initialPageParam: 0,
    initialData: {
      pageParams: [0],
      pages: [{ items: initialEvents, has_more: initialEvents.length === pageSize }],
    },
  });
}

export function useEvent(eventId: string) {
  return useQuery<EventEntry | null>({
    queryKey: ["event", eventId],
    queryFn: () => fetchEventById(eventId),
    enabled: !!eventId,
  });
}

export function useRegisterForEvent(): UseMutationResult<
  EventRegistration,  // data returned
  any,                // error type
  string              // variable type (eventId)
> {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation<EventRegistration, any, string>({
    mutationFn: (eventId: string) => {
      if (!user) throw new Error("User not logged in");
      return registerForEvent(eventId, user.id);
    },
    onSuccess: (_data, eventId) => {
      queryClient.invalidateQueries({ queryKey: ["event", eventId] });
      alert("Successfully registered!");
    },
    onError: (error: any) => {
      alert("Failed to register: " + error.message);
    },
  });
}

export function useDeregisterForEvent(): UseMutationResult<
  EventRegistration | null, // returned data
  Error,                    // error type
  string                    // variable type (eventId)
> {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation<EventRegistration | null, Error, string>({
    mutationFn: async (eventId) => {
      if (!user) throw new Error("User not logged in");
      return await deregisterForEvent(eventId, user.id);
    },
    onSuccess: (_data, eventId) => {
      // Re-fetch event data so registration list updates
      queryClient.invalidateQueries({ queryKey: ["event", eventId] });
      alert("Successfully deregistered!");
    },
    onError: (error) => {
      alert(`Failed to deregister: ${error.message}`);
    },
  });
}