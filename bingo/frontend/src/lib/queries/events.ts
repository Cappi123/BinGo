import supabase from "../../supabaseClient";
import type { EventEntry } from "../types";

/**
 * Fetch events that ended within the past `pastDays`,
 * or start within the next `futureDays`.
 */

export async function fetchEventsPaginated(
  page = 0,
  pageSize = 10,
  pastDays = 7,
  futureDays = 30
): Promise<{ items: EventEntry[]; has_more: boolean }> {
  const { data, error } = await supabase.rpc(
    "fetch_events_range_days_paginated",
    {
      p_limit: pageSize,
      p_offset: page * pageSize,
      p_days_past: pastDays,
      p_days_future: futureDays,
    }
  );

  if (error) throw error;

  return data ?? { items: [], has_more: false };
}

export async function checkEventRegistrationStatus(
  eventId: string,
  userId: string
): Promise<{ registered: boolean; attended: boolean }> {
  const { data, error } = await supabase
    .from("events_eventregistration")
    .select("id, attendance")
    .eq("event_id", eventId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Error checking registration:", error);
    return { registered: false, attended: false };
  }

  // If no data, user isn't registered
  if (!data) {
    return { registered: false, attended: false };
  }

  // If registered, return both states
  return {
    registered: true,
    attended: data.attendance,
  };
}


// Event Details
export async function fetchEventById(eventId: string) {
  // Fetch the event details
  const { data: event, error: eventError } = await supabase
    .from("events_event")
    .select("*")
    .eq("id", eventId)
    .single();

  if (eventError) throw eventError;

  // Fetch count of registrations for this event
  const { count: current_participants, error: countError } = await supabase
    .from("events_eventregistration")
    .select("id", { count: "exact", head: true })
    .eq("event_id", eventId);

  if (countError) throw countError;

  return {
    ...event,
    current_participants: current_participants ?? 0,
  };
}

export async function registerForEvent(eventId: string, userId: string) {
  const { data, error } = await supabase
    .from("events_eventregistration")
    .insert([
      {
        event_id: eventId,
        user_id: userId,
        registration_date: new Date().toISOString(),
        notes: "EMPTY",
        attendance: false,
      },
    ])
    .single();

  if (error) throw error;
  return data;
}

export async function deregisterForEvent(eventId: string, userId: string) {
  const { data, error, count } = await supabase
    .from("events_eventregistration")
    .delete({ count: "exact" })
    .eq("event_id", eventId)
    .eq("user_id", userId);

  if (error) throw error;

  console.log("Deleted rows:", count, data);
  return data;
}