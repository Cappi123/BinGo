import React, { useEffect, useState } from "react";
import AppShell from "../components/AppShell";
import { Link } from "react-router-dom";
import { usePaginatedEvents } from "../lib/hooks/events";
import { eventsLoader } from "../lib/loaders/EventsLoader";
import { checkEventRegistrationStatus } from "../lib/queries/events";
import type { EventEntry } from "../lib/types";
import { useAuth } from "../lib/AuthContext";

function EventTile({
  title,
  description,
  points,
  startDate,
  endDate,
  registrationDeadline,
  route,
  currentParticipants,
  maxParticipants,
  isRegistered,
  loading,
  attendance,
}: {
  title: string;
  description: string;
  points: number | null;
  startDate: string | null;
  endDate: string | null;
  registrationDeadline: string | null;
  route: string;
  currentParticipants?: number;
  maxParticipants?: number | null;
  isRegistered?: boolean;
  loading?: boolean;
  attendance?: boolean;
}) {
  const now = new Date();

  // Show skeleton if loading
  if (loading) {
    return (
      <div className="h-full p-6 border rounded-lg animate-pulse bg-gray-100 dark:bg-zinc-700"></div>
    );
  }

  // Determine event status
  let statusText = "";
  let statusColor = "";

  if (endDate && new Date(endDate) < now) {
    statusText = "Expired";
    statusColor =
      "bg-gray-300 text-gray-700 dark:bg-gray-700 dark:text-gray-200";
  } else if (
    startDate &&
    endDate &&
    new Date(startDate) <= now &&
    new Date(endDate) >= now
  ) {
    statusText = "Ongoing";
    statusColor =
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-700 dark:text-white";
  } else if (startDate && new Date(startDate) > now) {
    statusText = "Upcoming";
    statusColor = "bg-teal-100 text-teal-800 dark:bg-teal-700 dark:text-white";
  }

  const isRegistrationClosed =
    registrationDeadline && new Date(registrationDeadline) < now;
  const isRegistrationOpen =
    registrationDeadline && new Date(registrationDeadline) >= now;
  const isFullyBooked =
    maxParticipants !== null &&
    maxParticipants !== undefined &&
    (currentParticipants ?? 0) >= maxParticipants;

  const formatDate = (dateStr: string | null) =>
    dateStr
      ? new Intl.DateTimeFormat("en-SG", {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date(dateStr))
      : "-";

  return (
    <Link
      to={route}
      className="flex flex-col h-full rounded-lg border border-slate-200 bg-white p-6 transition-all hover:bg-emerald-200 dark:text-white dark:bg-zinc-800"
    >
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-1">{title}</h3>
        <p className="text-sm text-slate-600 dark:text-white">{description}</p>
      </div>

      <div className="mt-auto">
        <div className="mb-2 p-3 bg-slate-50 dark:bg-zinc-700 rounded text-xs space-y-1">
          <div>
            <strong>Start:</strong> {formatDate(startDate)}
          </div>
          <div>
            <strong>End:</strong> {formatDate(endDate)}
          </div>
          <div>
            <strong>Registration Deadline:</strong>{" "}
            {formatDate(registrationDeadline)}
          </div>
          <div>
            <strong>Participants:</strong> {currentParticipants ?? 0}
            {maxParticipants ? ` / ${maxParticipants}` : ""}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {points !== null && (
            <span className="inline-block px-3 py-1 text-xs font-semibold text-emerald-700 bg-emerald-100 rounded-full dark:bg-emerald-700 dark:text-white">
              +{points} Pts
            </span>
          )}

          {statusText && (
            <span
              className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${statusColor}`}
            >
              {statusText}
            </span>
          )}

          {attendance ? (
            <span className="inline-block px-3 py-1 text-xs font-semibold text-green-700 bg-green-100 rounded-full dark:bg-green-600 dark:text-white">
              Attended
            </span>
          ) : isRegistered && endDate && new Date(endDate) < new Date() ? (
            <span className="inline-block px-3 py-1 text-xs font-semibold text-red-700 bg-red-100 rounded-full dark:bg-red-700 dark:text-white">
              Missed
            </span>
          ) : isRegistered ? (
            <span className="inline-block px-3 py-1 text-xs font-semibold text-purple-700 bg-purple-100 rounded-full dark:bg-purple-500 dark:text-white">
              Registered
            </span>
          ) : isRegistrationOpen && !isFullyBooked ? (
            <span className="inline-block px-3 py-1 text-xs font-semibold text-blue-700 bg-blue-100 rounded-full dark:bg-blue-500 dark:text-white">
              Registration Open
            </span>
          ) : isRegistrationClosed ? (
            <span className="inline-block px-3 py-1 text-xs font-semibold text-red-700 bg-red-100 rounded-full dark:bg-red-700 dark:text-white">
              Registration Closed
            </span>
          ) : isFullyBooked ? (
            <span className="inline-block px-3 py-1 text-xs font-semibold text-gray-700 bg-gray-200 rounded-full dark:bg-gray-700 dark:text-white">
              Fully Booked
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

export default function Events(): React.ReactElement {
  const [initialEvents, setInitialEvents] = useState<EventEntry[]>([]);
  const [registrationMap, setRegistrationMap] = useState<
    Record<string, { registered: boolean; attended: boolean }>
  >({});

  const { user } = useAuth();

  useEffect(() => {
    async function loadInitial() {
      const { initialEvents } = await eventsLoader();
      setInitialEvents(initialEvents);

      if (user) {
        const statuses: Record<
          string,
          { registered: boolean; attended: boolean }
        > = {};

        await Promise.all(
          initialEvents.map(async (event) => {
            const { registered, attended } = await checkEventRegistrationStatus(
              event.id,
              user.id
            );

            statuses[event.id] = { registered, attended };
          })
        );

        setRegistrationMap(statuses);
      }
    }
    loadInitial();
  }, [user]);

  const { data, fetchNextPage, isFetchingNextPage, hasNextPage } =
    usePaginatedEvents(initialEvents, 10);

  if (!data) return <p>Loading events...</p>;

  const events = data.pages.flatMap((page) => page.items);

  return (
    <AppShell>
      <div className="px-4 lg:px-8 py-6">
        <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
          Events
        </h1>
        <p className="text-sm text-slate-600 dark:text-white">
          Join current and upcoming events
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {events.map((event) => {
            const status = registrationMap[event.id]; // could be undefined

            const isRegisteredFinal = status ? status.registered : undefined;
            const attendanceFinal = status ? status.attended : undefined;

            const now = new Date();
            const eventEnd = new Date(event.end_date ?? "");
            const hasAttended = eventEnd < now && attendanceFinal === true;

            return (
              <EventTile
                key={event.id}
                title={event.name}
                description={event.description}
                points={event.points_awarded}
                startDate={event.start_date}
                endDate={event.end_date}
                registrationDeadline={event.registration_deadline}
                route={`/me/events/${event.id}`}
                currentParticipants={event.current_participants}
                maxParticipants={event.max_participants}
                isRegistered={isRegisteredFinal}
                loading={isRegisteredFinal === undefined}
                attendance={hasAttended}
              />
            );
          })}
        </div>

        {hasNextPage && (
          <button
            className="mt-6 px-4 py-2 rounded bg-emerald-600 text-white hover:bg-emerald-700"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage ? "Loading..." : "Load More"}
          </button>
        )}
      </div>
    </AppShell>
  );
}
