"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import {
  EventDTO,
  EventManagementData,
  EventRegistrationRow,
  EventStatus,
} from "@/lib/types";

interface EventManagementClientProps {
  initialEvent: EventDTO;
  initialData: EventManagementData;
  initialError?: string;
}

function StatusPill({ status }: { status: EventStatus }) {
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
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${current.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${current.dot}`} />
      {current.label}
    </span>
  );
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function EventManagementClient({
  initialEvent,
  initialData,
  initialError = "",
}: EventManagementClientProps) {
  const router = useRouter();

  const [event, setEvent] = useState<EventDTO>(initialEvent);
  const [stats, setStats] = useState(initialData.stats);
  const [registrations, setRegistrations] = useState<EventRegistrationRow[]>(
    initialData.registrations
  );

  // Filter state
  const [search, setSearch] = useState("");
  const [ticketCategoryId, setTicketCategoryId] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [loadingList, setLoadingList] = useState(false);
  const [busyAction, setBusyAction] = useState(false);
  const [error, setError] = useState(initialError);
  const [selectedParticipant, setSelectedParticipant] =
    useState<EventRegistrationRow | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const isFirstRender = useRef(true);

  const buildFilterQuery = useCallback(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (ticketCategoryId !== "all") {
      params.set("ticketCategoryId", ticketCategoryId);
    }
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    return params.toString();
  }, [search, ticketCategoryId, dateFrom, dateTo]);

  const fetchParticipants = useCallback(async () => {
    setLoadingList(true);
    setError("");
    try {
      const qs = buildFilterQuery();
      const data = await apiFetch<EventManagementData>(
        `/api/events/${event._id}/registrations${qs ? `?${qs}` : ""}`
      );
      setStats(data.stats);
      setRegistrations(data.registrations);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load participants."
      );
    } finally {
      setLoadingList(false);
    }
  }, [event._id, buildFilterQuery]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      fetchParticipants();
    }, 220);
    return () => clearTimeout(timer);
  }, [fetchParticipants]);

  // Close drawer on Escape key
  useEffect(() => {
    if (!selectedParticipant) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelectedParticipant(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedParticipant]);

  async function handleStatusChange(nextStatus: EventStatus) {
    setBusyAction(true);
    setError("");
    try {
      const data = await apiFetch<{ event: EventDTO }>(
        `/api/events/${event._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      setEvent(data.event);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update event status."
      );
    } finally {
      setBusyAction(false);
    }
  }

  async function handleDeleteConfirmed() {
    setBusyAction(true);
    setError("");
    try {
      await apiFetch(`/api/events/${event._id}`, { method: "DELETE" });
      router.push("/dashboard/events");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete the event."
      );
      setBusyAction(false);
    }
  }

  async function handleExportCsv() {
    setError("");
    try {
      const qs = buildFilterQuery();
      const response = await fetch(
        `/api/events/${event._id}/registrations/export${qs ? `?${qs}` : ""}`,
        { credentials: "include" }
      );
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Could not export participants CSV.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${event.slug}-participants.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not export CSV."
      );
    }
  }

  function clearFilters() {
    setSearch("");
    setTicketCategoryId("all");
    setDateFrom("");
    setDateTo("");
  }

  const hasActiveFilters =
    Boolean(search.trim()) ||
    ticketCategoryId !== "all" ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  return (
    <div className="space-y-6">
      {/* Header & Event Actions */}
      <div className="rounded-2xl border border-[#dbe4e8] bg-white p-6 shadow-2xs">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div>
            <Link
              href="/dashboard/events"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0d9488] hover:underline"
            >
              ← Back to events
            </Link>
            <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold text-[#0f172a]">{event.name}</h1>
              <StatusPill status={event.status} />
            </div>
            <p className="mt-1 text-xs text-[#64748b]">
              Public URL:{" "}
              <Link
                href={`/event/${event.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[#0d9488] hover:underline"
              >
                /event/{event.slug} ↗
              </Link>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/dashboard/events/${event._id}/edit`}
              className="rounded-xl border border-[#dbe4e8] bg-white px-3.5 py-2 text-xs font-semibold text-[#0f172a] hover:bg-[#f3f7f8]"
            >
              Edit event
            </Link>
            <Link
              href={`/dashboard/events/${event._id}/landing`}
              className="rounded-xl border border-[#dbe4e8] bg-white px-3.5 py-2 text-xs font-semibold text-[#0f172a] hover:bg-[#f3f7f8]"
            >
              Edit landing page
            </Link>
            <Link
              href={`/dashboard/events/${event._id}/edit?step=3`}
              className="rounded-xl border border-[#dbe4e8] bg-white px-3.5 py-2 text-xs font-semibold text-[#0f172a] hover:bg-[#f3f7f8]"
            >
              Edit tickets
            </Link>
            <Link
              href={`/dashboard/events/${event._id}/form`}
              className="rounded-xl border border-[#dbe4e8] bg-white px-3.5 py-2 text-xs font-semibold text-[#0f172a] hover:bg-[#f3f7f8]"
            >
              Form builder
            </Link>

            {event.status === "published" ? (
              <button
                type="button"
                disabled={busyAction}
                onClick={() => handleStatusChange("draft")}
                className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-60"
              >
                Unpublish
              </button>
            ) : (
              <button
                type="button"
                disabled={busyAction}
                onClick={() => handleStatusChange("published")}
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60"
              >
                Publish
              </button>
            )}

            {event.status !== "closed" && (
              <button
                type="button"
                disabled={busyAction}
                onClick={() => handleStatusChange("closed")}
                className="rounded-xl border border-[#dbe4e8] bg-[#f8fbfb] px-3.5 py-2 text-xs font-semibold text-[#475569] hover:bg-[#edf2f4] disabled:opacity-60"
              >
                Close registrations
              </button>
            )}

            <button
              type="button"
              disabled={busyAction}
              onClick={() => setConfirmDeleteOpen(true)}
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
            >
              Delete / cancel
            </button>
          </div>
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

      {/* Per-event Stats */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#dbe4e8] bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#64748b]">
            Total registrations
          </p>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-[#0f172a]">
              {stats.totalRegistered}
            </span>
            <span className="text-xs text-[#64748b]">
              of {stats.maxRegistrations} max capacity
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#e2ecee]">
            <div
              className="h-full rounded-full bg-[#0d9488]"
              style={{
                width: `${
                  stats.maxRegistrations > 0
                    ? Math.min(
                        100,
                        Math.round(
                          (stats.totalRegistered / stats.maxRegistrations) * 100
                        )
                      )
                    : 0
                }%`,
              }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#dbe4e8] bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#64748b]">
            Seats remaining
          </p>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-[#0d9488]">
              {stats.seatsRemaining}
            </span>
            <span className="rounded-full bg-[#f0fdfa] px-2.5 py-0.5 text-xs font-semibold text-[#0f766e]">
              {stats.seatsRemaining === 0 ? "Sold out" : "Available"}
            </span>
          </div>
          <p className="mt-3 text-xs text-[#64748b]">
            Across {stats.categories.length} ticket{" "}
            {stats.categories.length === 1 ? "category" : "categories"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#dbe4e8] bg-white p-5 shadow-2xs sm:col-span-2 lg:col-span-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#64748b]">
            By ticket category
          </p>
          <div className="mt-3 space-y-2.5">
            {stats.categories.map((cat) => {
              const pct =
                cat.quantity > 0
                  ? Math.min(100, Math.round((cat.sold / cat.quantity) * 100))
                  : 0;
              return (
                <div key={cat.id}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0f172a]">
                      {cat.name}
                    </span>
                    <span className="text-[#475569]">
                      {cat.sold} / {cat.quantity} ({cat.remaining} left)
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#e2ecee]">
                    <div
                      className="h-full rounded-full bg-[#0d9488]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Participants Toolbar & Table */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-[#0f172a]">
              Participants ({registrations.length})
            </h2>
            <p className="text-xs text-[#64748b]">
              Search by name, email, or phone, filter by ticket or date, and
              export to CSV.
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={registrations.length === 0}
            className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#0d9488] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0f766e] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Export CSV
          </button>
        </div>

        {/* Search & filters */}
        <div className="grid gap-3 rounded-2xl border border-[#dbe4e8] bg-white p-4 shadow-2xs sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <label
              htmlFor="participant-search"
              className="block text-[11px] font-semibold uppercase tracking-wide text-[#64748b]"
            >
              Search
            </label>
            <input
              id="participant-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, email, phone, or registration ID..."
              className="mt-1 w-full rounded-xl border border-[#dbe4e8] bg-[#f8fbfb] px-3 py-2 text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="filter-ticket"
              className="block text-[11px] font-semibold uppercase tracking-wide text-[#64748b]"
            >
              Ticket category
            </label>
            <select
              id="filter-ticket"
              value={ticketCategoryId}
              onChange={(e) => setTicketCategoryId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#dbe4e8] bg-[#f8fbfb] px-3 py-2 text-sm text-[#0f172a] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            >
              <option value="all">All categories</option>
              {event.ticketCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="filter-date-from"
              className="block text-[11px] font-semibold uppercase tracking-wide text-[#64748b]"
            >
              From date
            </label>
            <input
              id="filter-date-from"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#dbe4e8] bg-[#f8fbfb] px-3 py-2 text-sm text-[#0f172a] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="filter-date-to"
              className="block text-[11px] font-semibold uppercase tracking-wide text-[#64748b]"
            >
              To date
            </label>
            <input
              id="filter-date-to"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#dbe4e8] bg-[#f8fbfb] px-3 py-2 text-sm text-[#0f172a] focus:border-[#0d9488] focus:bg-white focus:outline-none"
            />
          </div>

          {hasActiveFilters && (
            <div className="sm:col-span-2 lg:col-span-12">
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-[#0d9488] hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-[#dbe4e8] bg-white shadow-2xs">
          {loadingList ? (
            <div className="space-y-3 p-6">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-12 animate-pulse rounded-xl bg-[#f3f7f8]"
                />
              ))}
            </div>
          ) : registrations.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-semibold text-[#0f172a]">
                {hasActiveFilters
                  ? "No participants match your filters"
                  : "No participants registered yet"}
              </p>
              <p className="mt-1 text-xs text-[#64748b]">
                {hasActiveFilters
                  ? "Try clearing your search or widening the date range."
                  : "Share your public event page link so attendees can register."}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 rounded-xl border border-[#dbe4e8] bg-white px-4 py-2 text-xs font-semibold text-[#0f172a] hover:bg-[#f3f7f8]"
                >
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#edf2f4] bg-[#f8fbfb] text-xs font-medium text-[#64748b]">
                    <th className="px-5 py-3">Participant</th>
                    <th className="px-5 py-3">Phone</th>
                    <th className="px-5 py-3">Registration ID</th>
                    <th className="px-5 py-3">Ticket</th>
                    <th className="px-5 py-3">Registered at</th>
                    <th className="px-5 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf2f4]">
                  {registrations.map((reg) => (
                    <tr
                      key={reg._id}
                      className="transition-colors hover:bg-[#f8fbfb]"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#0f172a]">
                          {reg.name}
                        </p>
                        {reg.email && (
                          <p className="text-xs text-[#64748b]">{reg.email}</p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#475569]">
                        {reg.phone || "—"}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#0f172a]">
                        {reg.registrationId}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex rounded-full border border-[#99f6e4] bg-[#f0fdfa] px-2.5 py-0.5 text-xs font-medium text-[#0f766e]">
                          {reg.ticketCategoryName}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#64748b]">
                        {formatDateTime(reg.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedParticipant(reg)}
                          className="rounded-lg border border-[#dbe4e8] bg-white px-3 py-1.5 text-xs font-semibold text-[#0f172a] hover:bg-[#f3f7f8]"
                        >
                          View details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Participant Full Details Slide-over Drawer */}
      {selectedParticipant && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="participant-drawer-title"
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs"
          onClick={() => setSelectedParticipant(null)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#edf2f4] px-6 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#0d9488]">
                  Participant record
                </p>
                <h2
                  id="participant-drawer-title"
                  className="mt-0.5 text-lg font-bold text-[#0f172a]"
                >
                  {selectedParticipant.name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close details drawer"
                onClick={() => setSelectedParticipant(null)}
                className="rounded-lg border border-[#dbe4e8] px-2.5 py-1 text-sm font-semibold text-[#475569] hover:bg-[#f3f7f8]"
              >
                ×
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div className="flex items-center justify-between rounded-xl border border-[#99f6e4] bg-[#f0fdfa] p-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#0f766e]">
                    Registration ID
                  </p>
                  <p className="mt-0.5 font-mono text-lg font-bold text-[#0f172a]">
                    {selectedParticipant.registrationId}
                  </p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0f766e] shadow-2xs">
                  {selectedParticipant.ticketCategoryName}
                </span>
              </div>

              <div>
                <p className="text-xs font-medium text-[#64748b]">
                  Submitted on {formatDateTime(selectedParticipant.createdAt)}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-[#64748b]">
                  Form responses
                </h3>
                <dl className="mt-3 divide-y divide-[#edf2f4] rounded-xl border border-[#edf2f4]">
                  {selectedParticipant.labeledAnswers.map((item) => (
                    <div key={item.fieldId} className="px-4 py-3">
                      <dt className="text-xs font-medium text-[#64748b]">
                        {item.label}
                      </dt>
                      <dd className="mt-1 break-words text-sm font-semibold text-[#0f172a]">
                        {item.value || "—"}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="border-t border-[#edf2f4] px-6 py-4">
              <button
                type="button"
                onClick={() => setSelectedParticipant(null)}
                className="w-full rounded-xl border border-[#dbe4e8] bg-white px-4 py-2 text-sm font-semibold text-[#0f172a] hover:bg-[#f3f7f8]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete / Cancel Event Confirmation Dialog */}
      {confirmDeleteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-event-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#dbe4e8] bg-white p-6 shadow-2xl">
            <h2
              id="delete-event-title"
              className="text-lg font-bold text-[#0f172a]"
            >
              Delete &ldquo;{event.name}&rdquo;?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              This will permanently cancel and remove the event along with all{" "}
              {stats.totalRegistered} registration records. This action cannot
              be undone.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={busyAction}
                onClick={() => setConfirmDeleteOpen(false)}
                className="rounded-xl border border-[#dbe4e8] bg-white px-4 py-2 text-sm font-medium text-[#0f172a] hover:bg-[#f3f7f8]"
              >
                Keep event
              </button>
              <button
                type="button"
                disabled={busyAction}
                onClick={handleDeleteConfirmed}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {busyAction ? "Deleting..." : "Delete event"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
