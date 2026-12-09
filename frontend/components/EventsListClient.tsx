"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { EventDTO, EventStatus } from "@/lib/types";

interface EventsListClientProps {
  initialEvents: EventDTO[];
  initialError?: string;
}

const STATUS_FILTERS: Array<{ value: "all" | EventStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
  { value: "closed", label: "Closed" },
];

function StatusBadge({ status }: { status: EventStatus }) {
  const config: Record<
    EventStatus,
    { label: string; badge: string; dot: string }
  > = {
    published: {
      label: "Published",
      badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
      dot: "bg-emerald-500",
    },
    draft: {
      label: "Draft",
      badge: "border-amber-200 bg-amber-50 text-amber-700",
      dot: "bg-amber-500",
    },
    closed: {
      label: "Closed",
      badge: "border-slate-200 bg-slate-100 text-slate-600",
      dot: "bg-slate-400",
    },
  };

  const current = config[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${current.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${current.dot}`} />
      {current.label}
    </span>
  );
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function EventsListClient({
  initialEvents,
  initialError = "",
}: EventsListClientProps) {
  const [events, setEvents] = useState<EventDTO[]>(initialEvents);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | EventStatus>("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [busyEventId, setBusyEventId] = useState<string | null>(null);
  const [confirmDeleteEvent, setConfirmDeleteEvent] = useState<EventDTO | null>(
    null
  );
  const isFirstRender = useRef(true);

  const fetchFilteredEvents = useCallback(
    async (queryText: string, status: "all" | EventStatus) => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (queryText.trim()) params.set("search", queryText.trim());
        if (status !== "all") params.set("status", status);
        const queryString = params.toString();
        const data = await apiFetch<{ events: EventDTO[] }>(
          `/api/events${queryString ? `?${queryString}` : ""}`
        );
        setEvents(data.events);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not load events."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Debounce search/filter changes without re-fetching redundantly on initial mount.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      fetchFilteredEvents(search, statusFilter);
    }, 220);
    return () => clearTimeout(timer);
  }, [search, statusFilter, fetchFilteredEvents]);

  async function handleStatusChange(event: EventDTO, nextStatus: EventStatus) {
    setBusyEventId(event._id);
    setError("");
    try {
      const data = await apiFetch<{ event: EventDTO }>(
        `/api/events/${event._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      setEvents((prev) =>
        prev.map((item) => (item._id === event._id ? data.event : item))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update event status."
      );
    } finally {
      setBusyEventId(null);
    }
  }

  async function handleDeleteConfirmed() {
    if (!confirmDeleteEvent) return;
    const target = confirmDeleteEvent;
    setBusyEventId(target._id);
    setError("");

    try {
      await apiFetch(`/api/events/${target._id}`, { method: "DELETE" });
      setEvents((prev) => prev.filter((item) => item._id !== target._id));
      setConfirmDeleteEvent(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete the event."
      );
    } finally {
      setBusyEventId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[#0f172a]">Events</h1>
            <span className="rounded-full border border-[#dbe4e8] bg-white px-2.5 py-0.5 text-xs font-semibold text-[#475569]">
              {events.length}
            </span>
          </div>
          <p className="mt-1 text-sm text-[#475569]">
            Manage event details, publish public pages, and control registration
            status.
          </p>
        </div>

        <Link
          href="/dashboard/events/new"
          className="inline-flex w-fit items-center gap-1.5 rounded-xl bg-[#0d9488] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0f766e]"
        >
          <span>Create event</span>
          <span aria-hidden="true">+</span>
        </Link>
      </div>

      {/* Search & Segmented filter bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#dbe4e8] bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <label htmlFor="event-search" className="sr-only">
            Search events
          </label>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            id="event-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, category, or slug..."
            className="w-full rounded-xl border border-[#dbe4e8] bg-[#f8fbfb] py-2 pl-10 pr-3.5 text-sm text-[#0f172a] placeholder:text-[#94a3b8] transition-colors focus:border-[#0d9488] focus:bg-white focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
          />
        </div>

        <div
          role="group"
          aria-label="Filter events by status"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#f3f7f8] p-1"
        >
          {STATUS_FILTERS.map((filter) => {
            const active = statusFilter === filter.value;
            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => setStatusFilter(filter.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-white text-[#0d9488] shadow-2xs"
                    : "text-[#475569] hover:text-[#0f172a]"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Events list */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-2xl border border-[#dbe4e8] bg-white p-5"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f0fdfa] text-[#0d9488]">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="4" width="18" height="17" rx="2.5" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#0f172a]">
            {search || statusFilter !== "all"
              ? "No matching events found"
              : "No events created yet"}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#475569]">
            {search || statusFilter !== "all"
              ? "Try clearing your search term or switching to a different status filter."
              : "Create your first event to configure ticket categories, a custom registration form, and a public landing page."}
          </p>
          {search || statusFilter !== "all" ? (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
              }}
              className="mt-5 rounded-xl border border-[#dbe4e8] bg-white px-4 py-2 text-sm font-semibold text-[#0f172a] hover:bg-[#f3f7f8]"
            >
              Reset filters
            </button>
          ) : (
            <Link
              href="/dashboard/events/new"
              className="mt-5 inline-block rounded-xl bg-[#0d9488] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#0f766e]"
            >
              Create event
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((event) => {
            const isBusy = busyEventId === event._id;
            const fillPct =
              event.maxRegistrations > 0
                ? Math.min(
                    100,
                    Math.round(
                      (event.totalRegistered / event.maxRegistrations) * 100
                    )
                  )
                : 0;

            return (
              <article
                key={event._id}
                className="overflow-hidden rounded-2xl border border-[#dbe4e8] bg-white shadow-xs transition-all hover:border-[#cbd5e1] hover:shadow-sm"
              >
                <div className="flex flex-col justify-between gap-5 p-5 lg:flex-row lg:items-center">
                  <div className="flex min-w-0 items-start gap-4">
                    {event.logo || event.banner ? (
                      <img
                        src={event.logo || event.banner}
                        alt={`${event.name} visual`}
                        className="h-14 w-14 shrink-0 rounded-2xl border border-[#dbe4e8] object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f0fdfa] to-[#ccfbf1] text-sm font-bold text-[#0f766e]">
                        {event.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/dashboard/events/${event._id}`}
                          className="text-base font-bold text-[#0f172a] transition-colors hover:text-[#0d9488]"
                        >
                          {event.name}
                        </Link>
                        <StatusBadge status={event.status} />
                        <span className="rounded-md bg-[#f1f5f9] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                          {event.category}
                        </span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475569]">
                        <span className="inline-flex items-center gap-1">
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#64748b"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <rect x="3" y="4" width="18" height="17" rx="2" />
                            <path d="M16 2v4M8 2v4M3 10h18" />
                          </svg>
                          {formatDate(event.date)} · {event.startTime} –{" "}
                          {event.endTime}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#64748b"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                            <circle cx="12" cy="10" r="3" />
                          </svg>
                          {event.mode === "online"
                            ? "Online"
                            : event.venue || "Offline"}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-4">
                        <span className="rounded-md bg-[#f0fdfa] px-2 py-0.5 font-mono text-[11px] text-[#0f766e] ring-1 ring-[#ccfbf1]">
                          /event/{event.slug}
                        </span>

                        <div className="flex items-center gap-2 text-xs text-[#475569]">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#e2ecee]">
                            <div
                              className="h-full rounded-full bg-[#0d9488]"
                              style={{ width: `${fillPct}%` }}
                            />
                          </div>
                          <span className="font-medium">
                            {event.totalRegistered}/{event.maxRegistrations}{" "}
                            seats
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action toolbar */}
                  <div className="flex flex-wrap items-center gap-2 border-t border-[#edf2f4] pt-3 lg:border-t-0 lg:pt-0">
                    <Link
                      href={`/dashboard/events/${event._id}`}
                      className="rounded-xl bg-[#0d9488] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0f766e]"
                    >
                      Manage
                    </Link>

                    <Link
                      href={`/dashboard/events/${event._id}/edit`}
                      className="rounded-xl border border-[#dbe4e8] bg-white px-3.5 py-2 text-xs font-semibold text-[#0f172a] transition-colors hover:bg-[#f3f7f8]"
                    >
                      Edit
                    </Link>

                    <Link
                      href={`/event/${event.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-[#dbe4e8] bg-white px-3.5 py-2 text-xs font-semibold text-[#0f172a] transition-colors hover:bg-[#f3f7f8]"
                    >
                      View public page
                      <span aria-hidden="true">↗</span>
                    </Link>

                    {event.status === "published" ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(event, "draft")}
                        className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-60"
                      >
                        Unpublish
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(event, "published")}
                        className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 disabled:opacity-60"
                      >
                        Publish
                      </button>
                    )}

                    {event.status !== "closed" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(event, "closed")}
                        className="rounded-xl border border-[#dbe4e8] bg-[#f8fbfb] px-3.5 py-2 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#edf2f4] disabled:opacity-60"
                      >
                        Close registrations
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setConfirmDeleteEvent(event)}
                      className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-60"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Delete confirmation dialog */}
      {confirmDeleteEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#dbe4e8] bg-white p-6 shadow-2xl">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 6h18" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </div>
            <h2
              id="delete-dialog-title"
              className="mt-4 text-lg font-bold text-[#0f172a]"
            >
              Delete &ldquo;{confirmDeleteEvent.name}&rdquo;?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              This permanently removes the event, its landing page, custom form,
              and all participant registrations. This action cannot be undone.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={busyEventId === confirmDeleteEvent._id}
                onClick={() => setConfirmDeleteEvent(null)}
                className="rounded-xl border border-[#dbe4e8] bg-white px-4 py-2 text-sm font-medium text-[#0f172a] hover:bg-[#f3f7f8]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyEventId === confirmDeleteEvent._id}
                onClick={handleDeleteConfirmed}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {busyEventId === confirmDeleteEvent._id
                  ? "Deleting..."
                  : "Delete event"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
