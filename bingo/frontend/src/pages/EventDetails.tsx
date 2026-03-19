import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import AppShell from "../components/AppShell";
import {
  useEvent,
  useRegisterForEvent,
  useDeregisterForEvent,
} from "../lib/hooks/events";
import { checkEventRegistrationStatus } from "../lib/queries/events";
import { useAuth } from "../lib/AuthContext";

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "-";
  return new Intl.DateTimeFormat("en-SG", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateStr));
}

export default function EventDetails() {
  const { eventId } = useParams<{ eventId: string }>();
  const { user } = useAuth();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const {
    data: event,
    isLoading: eventLoading,
    error: eventError,
  } = useEvent(eventId!);

  const { mutate: register, isLoading: registering } = useRegisterForEvent();
  const { mutate: deregister, isLoading: deregistering } =
    useDeregisterForEvent();

  const [registrationStatus, setRegistrationStatus] = useState<
    | {
        registered: boolean;
        attended: boolean;
      }
    | undefined
  >(undefined);

  // Load registration status once event and user are loaded
  useEffect(() => {
    if (user && event) {
      checkEventRegistrationStatus(event.id, user.id).then(
        setRegistrationStatus
      );
    }
  }, [user, event]);

  if (eventLoading) return <div className="p-6">Loading...</div>;
  if (eventError)
    return <div className="p-6 text-red-500">Error loading event.</div>;
  if (!event) return <div className="p-6">Event not found.</div>;

  const now = new Date();
  const isEventOver = event.end_date ? new Date(event.end_date) < now : false;
  const isRegistrationClosed =
    event.registration_deadline && new Date(event.registration_deadline) < now;
  const isRegistrationOpen =
    event.registration_deadline && new Date(event.registration_deadline) >= now;
  const maxReached =
    event.max_participants !== null &&
    event.current_participants !== undefined &&
    event.current_participants >= event.max_participants;

  const isRegistered = registrationStatus?.registered ?? false;
  const attended = registrationStatus?.attended ?? false;
  const badgesLoading = registrationStatus === undefined;

  // Event lifecycle badge
  let statusText = "";
  let statusColor = "";
  if (event.end_date && new Date(event.end_date) < now) {
    statusText = "Expired";
    statusColor =
      "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200";
  } else if (
    event.start_date &&
    event.end_date &&
    new Date(event.start_date) <= now &&
    new Date(event.end_date) >= now
  ) {
    statusText = "Ongoing";
    statusColor =
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-700 dark:text-white";
  } else if (event.start_date && new Date(event.start_date) > now) {
    statusText = "Upcoming";
    statusColor = "bg-teal-100 text-teal-800 dark:bg-teal-700 dark:text-white";
  }

  return (
    <AppShell>
      <div className="p-6">
        {/* Event title & description */}
        <div className="flex justify-between items-start mb-6">
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
            {event.name}
          </h1>
          <Link
            to="/me/events"
            className="px-4 py-2 text-sm font-semibold rounded text-white bg-emerald-600 hover:bg-emerald-500 dark:bg-zinc-700 dark:hover:bg-zinc-600"
          >
            Back
          </Link>
        </div>
        <p className="text-slate-700 dark:text-slate-300 mb-6">
          {event.description}
        </p>

        {/* White box containing details + badges + button */}
        <div className="p-6 rounded-lg bg-white dark:bg-zinc-800 shadow-md space-y-4">
          {/* Event details */}
          <div className="space-y-2 text-sm">
            <div>
              <strong>Start:</strong> {formatDate(event.start_date)}
            </div>
            <div>
              <strong>End:</strong> {formatDate(event.end_date)}
            </div>
            <div>
              <strong>Registration Deadline:</strong>{" "}
              {formatDate(event.registration_deadline)}
            </div>
            <div>
              <strong>Location:</strong> {event.location}
            </div>
{event.location_url && (
  <img
    src={event.location_url}
    alt={event.name}
    className="w-full rounded-lg mb-4"
  />
)}

            <div>
              <strong>Event Type:</strong> {event.event_type ?? "-"}
            </div>
            {event.max_participants !== null && (
              <div>
                <strong>Participants:</strong> {event.current_participants ?? 0}
                /{event.max_participants}
              </div>
            )}
          </div>

          {/* Points + Status / Registration badges */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {/* Points Badge */}
              <span
                className={`inline-block px-3 py-1 text-xs font-semibold rounded-full transition-colors duration-200 ${
                  badgesLoading
                    ? "bg-gray-100 dark:bg-zinc-700 animate-pulse w-12 h-5"
                    : "text-emerald-700 bg-emerald-100 dark:bg-emerald-700 dark:text-white"
                }`}
              >
                {badgesLoading ? "" : `+${event.points_awarded ?? 0} Pts`}
              </span>

              {/* Event Status Badge */}
              {statusText && (
                <span
                  className={`inline-block px-3 py-1 text-xs font-semibold rounded-full transition-colors duration-200 ${statusColor} ${
                    badgesLoading ? "animate-pulse w-20 h-5" : ""
                  }`}
                >
                  {badgesLoading ? "" : statusText}
                </span>
              )}

              {/* Registration / Attendance Badge */}
              <span
                className={`inline-block px-3 py-1 text-xs font-semibold rounded-full transition-colors duration-200 ${
                  badgesLoading
                    ? "bg-gray-100 dark:bg-zinc-700 animate-pulse w-20 h-5"
                    : isEventOver && isRegistered && attended
                    ? "text-green-700 bg-green-100 dark:bg-green-600 dark:text-white" // Attended
                    : isEventOver && isRegistered && !attended
                    ? "text-red-700 bg-red-100 dark:bg-red-700 dark:text-white" // Missed
                    : isRegistered
                    ? "text-purple-700 bg-purple-100 dark:bg-purple-500 dark:text-white" // Registered
                    : isRegistrationOpen && maxReached
                    ? "text-gray-700 bg-gray-200 dark:bg-gray-700 dark:text-white" // Fully Booked
                    : isRegistrationOpen && !maxReached
                    ? "text-blue-700 bg-blue-100 dark:bg-blue-500 dark:text-white" // Registration Open
                    : "text-red-700 bg-red-100 dark:bg-red-700 dark:text-white" // Registration Closed
                }`}
              >
                {badgesLoading
                  ? ""
                  : isEventOver && isRegistered && attended
                  ? "Attended"
                  : isEventOver && isRegistered && !attended
                  ? "Missed"
                  : isRegistered
                  ? "Registered"
                  : isRegistrationOpen && maxReached
                  ? "Fully Booked"
                  : isRegistrationOpen && !maxReached
                  ? "Registration Open"
                  : "Registration Closed"}
              </span>
            </div>

            {/* Register / Deregister button */}
            {!isEventOver &&
              registrationStatus !== undefined &&
              (isRegistered || (isRegistrationOpen && !maxReached)) && (
                <button
                  onClick={() => {
                    if (isRegistered) deregister(event.id);
                    else register(event.id);
                  }}
                  disabled={registering || deregistering}
                  className="px-4 py-2 rounded text-white bg-emerald-700 hover:bg-emerald-600 dark:bg-zinc-700 dark:hover:bg-zinc-600"
                >
                  {registering
                    ? "Registering..."
                    : deregistering
                    ? "Deregistering..."
                    : isRegistered
                    ? "Deregister"
                    : "Register"}
                </button>
              )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
