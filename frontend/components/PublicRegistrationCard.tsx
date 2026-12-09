"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { DynamicFormRenderer } from "@/components/DynamicFormRenderer";
import { apiFetch } from "@/lib/api";
import {
  AnswerValue,
  EventDTO,
  PublicRegistrationState,
} from "@/lib/types";
import { validateDynamicFormAnswers } from "@/lib/validators";

interface PublicRegistrationCardProps {
  event: EventDTO;
  registrationState: PublicRegistrationState;
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function PublicRegistrationCard({
  event,
  registrationState,
}: PublicRegistrationCardProps) {
  const router = useRouter();
  const primaryColor = event.landingPage?.theme?.primaryColor || "#0d9488";

  const firstAvailableCategory = event.ticketCategories.find(
    (cat) => cat.sold < cat.quantity
  );

  const [selectedCategoryId, setSelectedCategoryId] = useState(
    firstAvailableCategory?.id || event.ticketCategories[0]?.id || ""
  );
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const remainingOverall = Math.max(
    0,
    event.maxRegistrations - event.totalRegistered
  );

  if (registrationState !== "open") {
    const stateContent: Record<
      Exclude<PublicRegistrationState, "open">,
      { badge: string; title: string; message: string }
    > = {
      not_started: {
        badge: "Opens soon",
        title: "Registration has not started yet",
        message: `Registration opens on ${formatDateTime(event.regStart)}.`,
      },
      ended: {
        badge: "Ended",
        title: "Registration window has ended",
        message: `Registration closed on ${formatDateTime(event.regEnd)}.`,
      },
      sold_out: {
        badge: "Sold out",
        title: "All seats are filled",
        message: `All ${event.maxRegistrations} available spots for this event have been claimed.`,
      },
      closed: {
        badge: "Closed",
        title: "Registration closed by organizer",
        message:
          "The organizer has closed new registrations for this event. Reach out to the contact email if you have questions.",
      },
      unpublished: {
        badge: "Unpublished",
        title: "Event is not published",
        message: "This event is currently in draft mode.",
      },
    };

    const info = stateContent[registrationState];

    return (
      <div className="rounded-2xl border border-[#dbe4e8] bg-white p-6 shadow-sm">
        <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          {info.badge}
        </span>
        <h3 className="mt-3 text-lg font-bold text-[#0f172a]">{info.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#475569]">
          {info.message}
        </p>
      </div>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError("");

    if (!selectedCategoryId) {
      setServerError("Please select a ticket category.");
      return;
    }

    const sortedFields = [...event.formFields].sort(
      (a, b) => a.order - b.order
    );
    const validation = validateDynamicFormAnswers(sortedFields, answers);

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setServerError("Please fix the highlighted fields before submitting.");
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const result = await apiFetch<{
        registrationId: string;
        eventSlug: string;
        emailSent: boolean;
      }>(`/api/public/events/${event.slug}/register`, {
        method: "POST",
        body: JSON.stringify({
          ticketCategoryId: selectedCategoryId,
          answers,
        }),
      });

      const emailFlag = result.emailSent ? "1" : "0";
      router.push(
        `/event/${event.slug}/confirmation?rid=${encodeURIComponent(
          result.registrationId
        )}&emailSent=${emailFlag}`
      );
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Could not complete your registration. Please try again."
      );
      setSubmitting(false);
    }
  }

  const sortedFields = [...event.formFields].sort((a, b) => a.order - b.order);

  return (
    <div className="rounded-2xl border border-[#dbe4e8] bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-[#edf2f4] pb-4">
        <div>
          <span
            className="inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold"
            style={{
              backgroundColor: `${primaryColor}18`,
              color: primaryColor,
            }}
          >
            Free registration
          </span>
          <h3 className="mt-2 text-xl font-bold text-[#0f172a]">
            Register for this event
          </h3>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-[#0f172a]">{remainingOverall}</p>
          <p className="text-[11px] text-[#64748b]">seats left</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
        {serverError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
          >
            {serverError}
          </div>
        )}

        {/* Ticket category picker */}
        <div>
          <span className="block text-sm font-semibold text-[#0f172a]">
            Choose a ticket pass <span className="text-red-600">*</span>
          </span>
          <div className="mt-2 space-y-2">
            {event.ticketCategories.map((cat) => {
              const remaining = Math.max(0, cat.quantity - cat.sold);
              const soldOut = remaining === 0;
              const selected = selectedCategoryId === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  disabled={soldOut || submitting}
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-left transition-all ${
                    soldOut
                      ? "cursor-not-allowed border-[#edf2f4] bg-slate-50 opacity-60"
                      : selected
                        ? "bg-[#f8fbfb] shadow-2xs"
                        : "border-[#dbe4e8] bg-white hover:bg-[#f8fbfb]"
                  }`}
                  style={
                    selected && !soldOut
                      ? {
                          borderColor: primaryColor,
                          boxShadow: `0 0 0 2px ${primaryColor}22`,
                        }
                      : undefined
                  }
                >
                  <div>
                    <p className="text-sm font-bold text-[#0f172a]">
                      {cat.name}
                    </p>
                    <p className="text-xs text-[#64748b]">Free pass</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      soldOut
                        ? "bg-slate-200 text-slate-600"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {soldOut ? "Sold out" : `${remaining} left`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic registration form */}
        <DynamicFormRenderer
          fields={sortedFields}
          answers={answers}
          errors={fieldErrors}
          accentColor={primaryColor}
          disabled={submitting}
          onChange={(fieldId, value) => {
            setAnswers((prev) => ({ ...prev, [fieldId]: value }));
            setFieldErrors((prev) => {
              if (!prev[fieldId]) return prev;
              const next = { ...prev };
              delete next[fieldId];
              return next;
            });
          }}
        />

        <button
          type="submit"
          disabled={submitting || !selectedCategoryId}
          className="w-full rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          style={{ backgroundColor: primaryColor }}
        >
          {submitting ? "Completing registration..." : "Complete registration"}
        </button>

        <p className="text-center text-[11px] text-[#64748b]">
          One registration per email address is allowed for this event.
        </p>
      </form>
    </div>
  );
}
