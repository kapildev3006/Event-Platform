"use client";

import { useState } from "react";
import Link from "next/link";
import { DashboardData, EventStatus, EventSummary } from "@/lib/types";

interface DashboardOverviewClientProps {
  data: DashboardData | null;
  loadError?: string;
}

function formatEventDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs === 1 ? "" : "s"} ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  return formatEventDate(isoDate);
}

function StatusPill({
  status,
  isPast = false,
}: {
  status: EventStatus;
  isPast?: boolean;
}) {
  if (isPast) {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
        Completed
      </span>
    );
  }

  const styles: Record<EventStatus, string> = {
    published: "bg-emerald-50 text-emerald-700",
    draft: "bg-amber-50 text-amber-700",
    closed: "bg-slate-100 text-slate-600",
  };
  const labels: Record<EventStatus, string> = {
    published: "Published",
    draft: "Draft",
    closed: "Closed",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function EventGridCard({
  event,
  isPast = false,
}: {
  event: EventSummary;
  isPast?: boolean;
}) {
  const fillPct =
    event.maxRegistrations > 0
      ? Math.min(
          100,
          Math.round((event.totalRegistered / event.maxRegistrations) * 100)
        )
      : 0;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[#dbe4e8] bg-white p-5 shadow-2xs transition-all hover:border-[#b7ccd1] hover:shadow-sm">
      <div>
        <div className="flex items-center justify-between gap-2">
          <StatusPill status={event.status} isPast={isPast} />
          <span className="truncate font-mono text-[11px] text-[#64748b]">
            /event/{event.slug}
          </span>
        </div>

        <h3 className="mt-3.5 text-base font-bold leading-snug text-[#0f172a]">
          {event.name}
        </h3>
        <p className="mt-1 truncate text-xs text-[#64748b]">
          {formatEventDate(event.date)} ·{" "}
          {event.mode === "online"
            ? "Online"
            : `${event.venue || "Venue TBD"} (Offline)`}
        </p>

        {isPast ? (
          <p className="mt-4 text-xs text-[#64748b]">
            {event.totalRegistered} / {event.maxRegistrations} seats registered
          </p>
        ) : (
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#64748b]">
                {event.totalRegistered > 0
                  ? "Registrations"
                  : "Capacity configured"}
              </span>
              <span className="font-semibold text-[#0f172a]">
                {event.totalRegistered} / {event.maxRegistrations}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#e2ecee]">
              <div
                className="h-full rounded-full bg-[#0d9488]"
                style={{ width: `${fillPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 pt-1">
        <Link
          href={`/dashboard/events/${event._id}/edit`}
          className="rounded-full border border-[#dbe4e8] bg-white px-4 py-1.5 text-xs font-semibold text-[#0f172a] transition-colors hover:bg-[#f3f7f8]"
        >
          {isPast ? "View Event" : "Manage"}
        </Link>

        {!isPast && (
          <Link
            href={`/dashboard/events/${event._id}/landing`}
            className="rounded-full bg-[#0d9488] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0f766e]"
          >
            Page Builder
          </Link>
        )}
      </div>
    </article>
  );
}

export function DashboardOverviewClient({
  data,
  loadError = "",
}: DashboardOverviewClientProps) {
  const [activeTab, setActiveTab] = useState<"upcoming" | "past">("upcoming");

  const upcomingEvents = data?.upcomingEvents ?? [];
  const pastEvents = data?.pastEvents ?? [];
  const recentRegistrations = data?.recentRegistrations ?? [];

  const visibleEvents = activeTab === "upcoming" ? upcomingEvents : pastEvents;

  return (
    <div className="space-y-8">
      {/* Clean top workspace header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0f172a] sm:text-[28px]">
            Organization Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#64748b]">
            Track active events, landing page status, and live participant
            registrations.
          </p>
        </div>

        <Link
          href="/dashboard/events/new"
          className="inline-flex w-fit items-center gap-2 rounded-full bg-[#0d9488] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0f766e]"
        >
          <span aria-hidden="true">+</span>
          <span>Create Event</span>
        </Link>
      </div>

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {loadError}
        </div>
      )}

      {/* 3 Compact KPI cards */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#dbe4e8] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#64748b]">
              Total Events Created
            </span>
            <span className="text-[#475569]">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="17" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
            </span>
          </div>
          <div className="mt-4 flex items-baseline justify-between gap-2">
            <span className="text-3xl font-bold text-[#0f172a]">
              {data?.stats.totalEvents ?? 0}
            </span>
            <span className="text-xs text-[#64748b]">
              {pastEvents.length} past · {upcomingEvents.length} upcoming
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#dbe4e8] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#64748b]">
              Active Published Events
            </span>
            <span className="text-[#0d9488]">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M3.6 9h16.8M3.6 15h16.8" />
                <path d="M12 3a14 14 0 0 0 0 18M12 3a14 14 0 0 1 0 18" />
              </svg>
            </span>
          </div>
          <div className="mt-4 flex items-baseline justify-between gap-2">
            <span className="text-3xl font-bold text-[#0f172a]">
              {data?.stats.activeEvents ?? 0}
            </span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              Live
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#dbe4e8] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#64748b]">
              Total Registrations
            </span>
            <span className="text-amber-600">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
                <path d="M13 5v2M13 17v2M13 11v2" />
              </svg>
            </span>
          </div>
          <div className="mt-4 flex items-baseline justify-between gap-2">
            <span className="text-3xl font-bold text-[#0f172a]">
              {data?.stats.totalRegistrations ?? 0}
            </span>
            <span className="text-xs font-semibold text-[#0d9488]">
              {recentRegistrations.length > 0
                ? `${recentRegistrations.length} recent`
                : "Across all events"}
            </span>
          </div>
        </div>
      </section>

      {/* Your Events section with Upcoming / Past tabs + 3-column grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-[#0f172a]">Your Events</h2>

          <div
            role="tablist"
            aria-label="Filter events by time"
            className="inline-flex items-center rounded-full border border-[#dbe4e8] bg-white p-1 shadow-2xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "upcoming"}
              onClick={() => setActiveTab("upcoming")}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                activeTab === "upcoming"
                  ? "bg-[#f0fdfa] text-[#0f766e]"
                  : "text-[#64748b] hover:text-[#0f172a]"
              }`}
            >
              Upcoming ({upcomingEvents.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "past"}
              onClick={() => setActiveTab("past")}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                activeTab === "past"
                  ? "bg-[#f0fdfa] text-[#0f766e]"
                  : "text-[#64748b] hover:text-[#0f172a]"
              }`}
            >
              Past Events ({pastEvents.length})
            </button>
          </div>
        </div>

        {visibleEvents.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleEvents.slice(0, 6).map((event) => (
              <EventGridCard
                key={event._id}
                event={event}
                isPast={activeTab === "past"}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white p-10 text-center">
            <h3 className="text-base font-bold text-[#0f172a]">
              {activeTab === "upcoming"
                ? "No upcoming events yet"
                : "No past events"}
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-xs text-[#64748b]">
              {activeTab === "upcoming"
                ? "Create your first event to build its landing page, registration form, and ticket passes."
                : "Events whose scheduled date has passed will appear here."}
            </p>
            {activeTab === "upcoming" && (
              <Link
                href="/dashboard/events/new"
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#0d9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0f766e]"
              >
                + Create Event
              </Link>
            )}
          </div>
        )}
      </section>

      {/* Recent Registrations table */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-[#0f172a]">
            Recent Registrations
          </h2>
          <Link
            href="/dashboard/events"
            className="text-xs font-semibold text-[#0d9488] hover:underline"
          >
            View all events
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#dbe4e8] bg-white shadow-2xs">
          {recentRegistrations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#edf2f4] bg-[#f8fbfb] text-xs font-medium text-[#64748b]">
                    <th className="px-5 py-3">Participant</th>
                    <th className="px-5 py-3">Event</th>
                    <th className="px-5 py-3">Ticket Tier</th>
                    <th className="px-5 py-3">Registration ID</th>
                    <th className="px-5 py-3 text-right">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf2f4]">
                  {recentRegistrations.map((reg) => (
                    <tr
                      key={reg._id}
                      className="transition-colors hover:bg-[#f8fbfb]"
                    >
                      <td className="px-5 py-3.5 font-semibold text-[#0f172a]">
                        {reg.participantLabel}
                      </td>
                      <td className="px-5 py-3.5 text-[#475569]">
                        {reg.eventName}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex rounded-full border border-[#99f6e4] bg-[#f0fdfa] px-2.5 py-0.5 text-xs font-medium text-[#0f766e]">
                          {reg.ticketCategoryName}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-[#475569]">
                        {reg.registrationId}
                      </td>
                      <td className="px-5 py-3.5 text-right text-xs text-[#64748b]">
                        {formatRelativeTime(reg.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center">
              <p className="text-sm font-semibold text-[#0f172a]">
                No registrations recorded yet
              </p>
              <p className="mt-1 text-xs text-[#64748b]">
                Once visitors register on your published event pages, their
                submissions will appear here.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
