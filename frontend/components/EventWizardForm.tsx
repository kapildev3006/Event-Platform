"use client";

import { ChangeEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { EventDTO, EventMode, OrganizationDTO } from "@/lib/types";
import { eventBasicsSchema, eventTicketsSchema } from "@/lib/validators";

interface EventWizardFormProps {
  mode: "create" | "edit";
  organization: OrganizationDTO;
  initialEvent?: EventDTO;
  justCreated?: boolean;
  initialStep?: 1 | 2 | 3;
}

interface TicketCategoryDraft {
  id: string;
  name: string;
  quantity: string;
  sold: number;
}

const STEPS = [
  { id: 1, title: "Basics", subtitle: "Details, schedule & venue" },
  { id: 2, title: "Media", subtitle: "Banner & event logo" },
  { id: 3, title: "Tickets", subtitle: "Categories & capacity" },
] as const;

const CATEGORY_SUGGESTIONS = [
  "Technology",
  "Hackathon",
  "Workshop",
  "Conference",
  "Community",
  "Cultural",
];

function toDateInputValue(iso?: string): string {
  if (!iso) return "";
  return new Date(iso).toISOString().slice(0, 10);
}

function toDateTimeLocalValue(iso?: string, fallbackOffsetDays = 0): string {
  const date = iso ? new Date(iso) : new Date();
  if (!iso && fallbackOffsetDays !== 0) {
    date.setDate(date.getDate() + fallbackOffsetDays);
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function slugPreview(name: string): string {
  const cleaned = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || "your-event-slug";
}

function formatPreviewDate(value: string): string {
  if (!value) return "Date not set";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Date not set";
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function EventWizardForm({
  mode,
  organization,
  initialEvent,
  justCreated = false,
  initialStep = 1,
}: EventWizardFormProps) {
  const router = useRouter();

  const [step, setStep] = useState<1 | 2 | 3>(initialStep);

  // Step 1: Basics
  const [name, setName] = useState(initialEvent?.name || "");
  const [category, setCategory] = useState(
    initialEvent?.category || "Technology"
  );
  const [description, setDescription] = useState(
    initialEvent?.description || ""
  );
  const [date, setDate] = useState(toDateInputValue(initialEvent?.date));
  const [startTime, setStartTime] = useState(initialEvent?.startTime || "10:00");
  const [endTime, setEndTime] = useState(initialEvent?.endTime || "17:00");
  const [eventMode, setEventMode] = useState<EventMode>(
    initialEvent?.mode || "offline"
  );
  const [venue, setVenue] = useState(initialEvent?.venue || "");
  const [organizer, setOrganizer] = useState(
    initialEvent?.organizer || organization.name
  );
  const [contactEmail, setContactEmail] = useState(
    initialEvent?.contactEmail || organization.email
  );
  const [contactPhone, setContactPhone] = useState(
    initialEvent?.contactPhone || organization.phone
  );

  // Step 2: Media
  const [banner, setBanner] = useState(initialEvent?.banner || "");
  const [logo, setLogo] = useState(initialEvent?.logo || "");
  const [uploadingField, setUploadingField] = useState<"banner" | "logo" | null>(
    null
  );

  // Step 3: Tickets & Capacity
  const [maxRegistrations, setMaxRegistrations] = useState(
    String(initialEvent?.maxRegistrations || 200)
  );
  const [regStart, setRegStart] = useState(
    toDateTimeLocalValue(initialEvent?.regStart, 0)
  );
  const [regEnd, setRegEnd] = useState(
    toDateTimeLocalValue(initialEvent?.regEnd, 30)
  );
  const [ticketCategories, setTicketCategories] = useState<
    TicketCategoryDraft[]
  >(
    initialEvent?.ticketCategories?.length
      ? initialEvent.ticketCategories.map((cat) => ({
          id: cat.id,
          name: cat.name,
          quantity: String(cat.quantity),
          sold: cat.sold,
        }))
      : [
          {
            id: "general",
            name: "General",
            quantity: "100",
            sold: 0,
          },
        ]
  );

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState(
    justCreated
      ? "Event created as draft. Continue to build your registration form or landing page below."
      : ""
  );
  const [submitting, setSubmitting] = useState(false);

  function validateStep1(): boolean {
    const parsed = eventBasicsSchema.safeParse({
      name,
      description,
      category,
      date,
      startTime,
      endTime,
      mode: eventMode,
      venue,
      organizer,
      contactEmail,
      contactPhone,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "form");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return false;
    }

    setFieldErrors({});
    return true;
  }

  function validateStep3(): boolean {
    const parsed = eventTicketsSchema.safeParse({
      maxRegistrations,
      regStart,
      regEnd,
      ticketCategories: ticketCategories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        quantity: cat.quantity,
      })),
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return false;
    }

    setFieldErrors({});
    return true;
  }

  function goToStep(targetStep: 1 | 2 | 3) {
    setServerError("");
    if (targetStep > step && step === 1) {
      if (!validateStep1()) return;
    }
    setStep(targetStep);
  }

  async function handleImageUpload(
    field: "banner" | "logo",
    e: ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    setServerError("");
    setUploadingField(field);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "Image upload failed.");
      }

      if (field === "banner") {
        setBanner(data.url);
      } else {
        setLogo(data.url);
      }
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Could not upload image."
      );
    } finally {
      setUploadingField(null);
      e.target.value = "";
    }
  }

  function addTicketCategory() {
    setTicketCategories((prev) => [
      ...prev,
      {
        id: `cat_${Date.now().toString(36)}_${prev.length + 1}`,
        name: "",
        quantity: "50",
        sold: 0,
      },
    ]);
  }

  function updateTicketCategory(
    index: number,
    patch: Partial<Pick<TicketCategoryDraft, "name" | "quantity">>
  ) {
    setTicketCategories((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  }

  function removeTicketCategory(index: number) {
    setTicketCategories((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSave() {
    setServerError("");
    setSuccessMessage("");

    if (!validateStep1()) {
      setStep(1);
      return;
    }
    if (!validateStep3()) {
      setStep(3);
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        category: category.trim(),
        date,
        startTime,
        endTime,
        mode: eventMode,
        venue: venue.trim(),
        organizer: organizer.trim(),
        contactEmail: contactEmail.trim(),
        contactPhone: contactPhone.trim(),
        banner,
        logo,
        maxRegistrations: Number(maxRegistrations),
        regStart,
        regEnd,
        ticketCategories: ticketCategories.map((cat) => ({
          id: cat.id,
          name: cat.name.trim(),
          quantity: Number(cat.quantity),
        })),
      };

      if (mode === "create") {
        const data = await apiFetch<{ event: EventDTO }>("/api/events", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        router.push(`/dashboard/events/${data.event._id}/edit?created=1`);
        router.refresh();
      } else if (initialEvent) {
        await apiFetch<{ event: EventDTO }>(
          `/api/events/${initialEvent._id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
        setSuccessMessage("Event details updated.");
        router.refresh();
      }
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Could not save event."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const totalCategorySeats = ticketCategories.reduce(
    (sum, cat) => sum + (Number(cat.quantity) || 0),
    0
  );

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-[#dbe4e8] bg-white px-3.5 py-2.5 text-sm text-[#0f172a] placeholder:text-[#94a3b8] transition-colors focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none";

  return (
    <div className="space-y-6">
      {/* Header & builder shortcuts */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/dashboard/events"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0d9488] hover:underline"
          >
            ← Back to events
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-[#0f172a]">
            {mode === "create"
              ? "Create new event"
              : initialEvent?.name || "Edit event"}
          </h1>
          {mode === "edit" && initialEvent && (
            <p className="mt-0.5 text-xs text-[#64748b]">
              Public URL:{" "}
              <span className="font-mono text-[#0d9488]">
                /event/{initialEvent.slug}
              </span>
            </p>
          )}
        </div>

        {mode === "edit" && initialEvent && (
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/dashboard/events/${initialEvent._id}`}
              className="rounded-xl border border-[#dbe4e8] bg-white px-4 py-2 text-xs font-semibold text-[#0f172a] shadow-2xs transition-colors hover:bg-[#f3f7f8]"
            >
              Manage &amp; participants
            </Link>
            <Link
              href={`/dashboard/events/${initialEvent._id}/form`}
              className="rounded-xl border border-[#dbe4e8] bg-white px-4 py-2 text-xs font-semibold text-[#0f172a] shadow-2xs transition-colors hover:bg-[#f3f7f8]"
            >
              Form builder →
            </Link>
            <Link
              href={`/dashboard/events/${initialEvent._id}/landing`}
              className="rounded-xl bg-[#0d9488] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0f766e]"
            >
              Landing page builder →
            </Link>
          </div>
        )}
      </div>

      {/* Step progress bar */}
      <div className="grid gap-3 sm:grid-cols-3">
        {STEPS.map((item) => {
          const isCurrent = step === item.id;
          const isCompleted = step > item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => goToStep(item.id)}
              className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all ${
                isCurrent
                  ? "border-[#0d9488] bg-white shadow-sm ring-2 ring-[#0d9488]/10"
                  : "border-[#dbe4e8] bg-white/75 hover:bg-white"
              }`}
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                  isCurrent
                    ? "bg-[#0d9488] text-white shadow-xs"
                    : isCompleted
                      ? "bg-emerald-600 text-white"
                      : "bg-[#f1f5f9] text-[#475569]"
                }`}
              >
                {isCompleted ? "✓" : item.id}
              </span>
              <div>
                <p className="text-sm font-bold text-[#0f172a]">{item.title}</p>
                <p className="text-xs text-[#64748b]">{item.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>

      {successMessage && (
        <div
          role="status"
          className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm text-emerald-800 sm:flex-row sm:items-center"
        >
          <span className="font-medium">{successMessage}</span>
          {mode === "edit" && initialEvent && (
            <div className="flex shrink-0 gap-2">
              <Link
                href={`/dashboard/events/${initialEvent._id}/form`}
                className="rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                Form builder
              </Link>
              <Link
                href={`/dashboard/events/${initialEvent._id}/landing`}
                className="rounded-xl border border-emerald-700 bg-white px-3.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                Landing page
              </Link>
            </div>
          )}
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-12">
        {/* Main form card */}
        <div className="rounded-2xl border border-[#dbe4e8] bg-white p-6 shadow-xs sm:p-8 xl:col-span-8">
          {/* STEP 1: BASICS */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="event-name"
                    className="block text-sm font-medium text-[#0f172a]"
                  >
                    Event name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="event-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="TechFest Summit 2027"
                    className={inputClass}
                  />
                  {mode === "create" && (
                    <p className="mt-1.5 text-xs text-[#64748b]">
                      Public link preview:{" "}
                      <span className="rounded bg-[#f0fdfa] px-1.5 py-0.5 font-mono text-[#0f766e]">
                        /event/{slugPreview(name)}
                      </span>
                    </p>
                  )}
                  {fieldErrors.name && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="event-category"
                    className="block text-sm font-medium text-[#0f172a]"
                  >
                    Category <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="event-category"
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Technology"
                    className={inputClass}
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {CATEGORY_SUGGESTIONS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setCategory(item)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          category === item
                            ? "bg-[#0d9488] text-white"
                            : "bg-[#f1f5f9] text-[#475569] hover:bg-[#e2e8f0]"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                  {fieldErrors.category && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.category}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="event-date"
                    className="block text-sm font-medium text-[#0f172a]"
                  >
                    Event date <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="event-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className={inputClass}
                  />
                  {fieldErrors.date && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.date}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="event-start-time"
                    className="block text-sm font-medium text-[#0f172a]"
                  >
                    Start time <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="event-start-time"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className={inputClass}
                  />
                  {fieldErrors.startTime && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.startTime}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="event-end-time"
                    className="block text-sm font-medium text-[#0f172a]"
                  >
                    End time <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="event-end-time"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className={inputClass}
                  />
                  {fieldErrors.endTime && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.endTime}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="event-description"
                  className="block text-sm font-medium text-[#0f172a]"
                >
                  Description <span className="text-red-600">*</span>
                </label>
                <textarea
                  id="event-description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Join student builders, engineers, and founders for a full-day technical summit featuring hands-on workshops and lightning talks."
                  className={inputClass}
                />
                {fieldErrors.description && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.description}
                  </p>
                )}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <span className="block text-sm font-medium text-[#0f172a]">
                    Event mode <span className="text-red-600">*</span>
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-3">
                    {(["offline", "online"] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setEventMode(option)}
                        className={`flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold capitalize transition-all ${
                          eventMode === option
                            ? "border-[#0d9488] bg-[#f0fdfa] text-[#0f766e] ring-2 ring-[#0d9488]/10"
                            : "border-[#dbe4e8] bg-white text-[#475569] hover:bg-[#f8fbfb]"
                        }`}
                      >
                        {option === "offline" ? "In-person" : "Online"}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="event-venue"
                    className="block text-sm font-medium text-[#0f172a]"
                  >
                    {eventMode === "online"
                      ? "Meeting link / platform (optional)"
                      : "Venue / address"}
                    {eventMode === "offline" && (
                      <span className="text-red-600"> *</span>
                    )}
                  </label>
                  <input
                    id="event-venue"
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder={
                      eventMode === "online"
                        ? "Zoom / YouTube Live link shared upon registration"
                        : "Main Auditorium, IIIT Campus, New Delhi"
                    }
                    className={inputClass}
                  />
                  {fieldErrors.venue && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.venue}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 border-t border-[#edf2f4] pt-5 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="event-organizer"
                    className="block text-sm font-medium text-[#0f172a]"
                  >
                    Organizer name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="event-organizer"
                    type="text"
                    value={organizer}
                    onChange={(e) => setOrganizer(e.target.value)}
                    className={inputClass}
                  />
                  {fieldErrors.organizer && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.organizer}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="event-contact-email"
                    className="block text-sm font-medium text-[#0f172a]"
                  >
                    Contact email <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="event-contact-email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className={inputClass}
                  />
                  {fieldErrors.contactEmail && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.contactEmail}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="event-contact-phone"
                    className="block text-sm font-medium text-[#0f172a]"
                  >
                    Contact phone <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="event-contact-phone"
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className={inputClass}
                  />
                  {fieldErrors.contactPhone && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.contactPhone}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: MEDIA */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-[#0f172a]">
                  Event banner &amp; logo
                </h2>
                <p className="mt-1 text-sm text-[#475569]">
                  Upload a wide banner image and a square logo for your event
                  page. Both are optional and can be updated anytime.
                </p>
              </div>

              <div>
                <span className="block text-sm font-medium text-[#0f172a]">
                  Event banner
                </span>
                <div className="mt-2 rounded-2xl border border-dashed border-[#cbd5e1] bg-[#f8fbfb] p-4">
                  {banner ? (
                    <div className="space-y-3">
                      <img
                        src={banner}
                        alt="Event banner preview"
                        className="h-48 w-full rounded-xl border border-[#dbe4e8] object-cover"
                      />
                      <div className="flex items-center gap-3">
                        <label
                          htmlFor="event-banner-upload"
                          className="cursor-pointer rounded-xl border border-[#dbe4e8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0f172a] hover:bg-[#f0fdfa]"
                        >
                          {uploadingField === "banner"
                            ? "Uploading..."
                            : "Replace banner"}
                        </label>
                        <button
                          type="button"
                          onClick={() => setBanner("")}
                          className="text-xs font-semibold text-red-600 hover:underline"
                        >
                          Remove banner
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="py-8 text-center">
                      <p className="text-sm font-medium text-[#0f172a]">
                        Upload an event cover banner
                      </p>
                      <p className="mt-1 text-xs text-[#64748b]">
                        Wide 16:9 image (PNG, JPG, WebP, or GIF up to 5 MB)
                      </p>
                      <label
                        htmlFor="event-banner-upload"
                        className="mt-4 inline-block cursor-pointer rounded-xl border border-[#dbe4e8] bg-white px-4 py-2 text-xs font-semibold text-[#0f172a] shadow-2xs hover:bg-[#f0fdfa]"
                      >
                        {uploadingField === "banner"
                          ? "Uploading banner..."
                          : "Choose banner image"}
                      </label>
                    </div>
                  )}
                  <input
                    id="event-banner-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    disabled={uploadingField !== null}
                    onChange={(e) => handleImageUpload("banner", e)}
                    className="sr-only"
                  />
                </div>
              </div>

              <div>
                <span className="block text-sm font-medium text-[#0f172a]">
                  Event logo
                </span>
                <div className="mt-2 flex items-center gap-4 rounded-2xl border border-dashed border-[#cbd5e1] bg-[#f8fbfb] p-4">
                  {logo ? (
                    <img
                      src={logo}
                      alt="Event logo preview"
                      className="h-16 w-16 rounded-2xl border border-[#dbe4e8] bg-white object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#dbe4e8] bg-white text-xs font-medium text-[#64748b]">
                      Logo
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <label
                      htmlFor="event-logo-upload"
                      className="cursor-pointer rounded-xl border border-[#dbe4e8] bg-white px-3.5 py-2 text-xs font-semibold text-[#0f172a] shadow-2xs hover:bg-[#f0fdfa]"
                    >
                      {uploadingField === "logo"
                        ? "Uploading logo..."
                        : logo
                          ? "Replace logo"
                          : "Upload event logo"}
                    </label>
                    <input
                      id="event-logo-upload"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      disabled={uploadingField !== null}
                      onChange={(e) => handleImageUpload("logo", e)}
                      className="sr-only"
                    />
                    {logo && (
                      <button
                        type="button"
                        onClick={() => setLogo("")}
                        className="text-xs font-semibold text-red-600 hover:underline"
                      >
                        Remove logo
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: TICKETS & CAPACITY */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="grid gap-5 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="max-registrations"
                    className="block text-sm font-medium text-[#0f172a]"
                  >
                    Max registrations <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="max-registrations"
                    type="number"
                    min={1}
                    value={maxRegistrations}
                    onChange={(e) => setMaxRegistrations(e.target.value)}
                    className={inputClass}
                  />
                  {fieldErrors.maxRegistrations && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.maxRegistrations}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-start"
                    className="block text-sm font-medium text-[#0f172a]"
                  >
                    Registration opens <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="reg-start"
                    type="datetime-local"
                    value={regStart}
                    onChange={(e) => setRegStart(e.target.value)}
                    className={inputClass}
                  />
                  {fieldErrors.regStart && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.regStart}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-end"
                    className="block text-sm font-medium text-[#0f172a]"
                  >
                    Registration closes <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="reg-end"
                    type="datetime-local"
                    value={regEnd}
                    onChange={(e) => setRegEnd(e.target.value)}
                    className={inputClass}
                  />
                  {fieldErrors.regEnd && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.regEnd}
                    </p>
                  )}
                </div>
              </div>

              <div className="border-t border-[#edf2f4] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-[#0f172a]">
                      Free ticket categories
                    </h2>
                    <p className="text-xs text-[#64748b]">
                      Total across categories:{" "}
                      <span className="font-semibold text-[#0f172a]">
                        {totalCategorySeats} seats
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addTicketCategory}
                    className="rounded-xl border border-[#99f6e4] bg-[#f0fdfa] px-3.5 py-1.5 text-xs font-semibold text-[#0f766e] transition-colors hover:bg-[#ccfbf1]"
                  >
                    + Add ticket category
                  </button>
                </div>

                {fieldErrors.ticketCategories && (
                  <p className="mt-2 text-xs text-red-600">
                    {fieldErrors.ticketCategories}
                  </p>
                )}

                <div className="mt-4 space-y-3">
                  {ticketCategories.map((cat, idx) => (
                    <div
                      key={cat.id}
                      className="grid items-start gap-3 rounded-2xl border border-[#edf2f4] bg-[#f8fbfb] p-4 sm:grid-cols-12"
                    >
                      <div className="sm:col-span-6">
                        <label
                          htmlFor={`cat-name-${cat.id}`}
                          className="block text-xs font-semibold text-[#0f172a]"
                        >
                          Category name
                        </label>
                        <input
                          id={`cat-name-${cat.id}`}
                          type="text"
                          value={cat.name}
                          onChange={(e) =>
                            updateTicketCategory(idx, { name: e.target.value })
                          }
                          placeholder="Student Pass"
                          className="mt-1 w-full rounded-xl border border-[#dbe4e8] bg-white px-3 py-2 text-sm text-[#0f172a] focus:border-[#0d9488] focus:outline-none"
                        />
                        {fieldErrors[`ticketCategories.${idx}.name`] && (
                          <p className="mt-1 text-xs text-red-600">
                            {fieldErrors[`ticketCategories.${idx}.name`]}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-4">
                        <label
                          htmlFor={`cat-qty-${cat.id}`}
                          className="block text-xs font-semibold text-[#0f172a]"
                        >
                          Seat quantity{" "}
                          {cat.sold > 0 && (
                            <span className="text-[#64748b]">
                              ({cat.sold} registered)
                            </span>
                          )}
                        </label>
                        <input
                          id={`cat-qty-${cat.id}`}
                          type="number"
                          min={Math.max(1, cat.sold)}
                          value={cat.quantity}
                          onChange={(e) =>
                            updateTicketCategory(idx, {
                              quantity: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[#dbe4e8] bg-white px-3 py-2 text-sm text-[#0f172a] focus:border-[#0d9488] focus:outline-none"
                        />
                        {fieldErrors[`ticketCategories.${idx}.quantity`] && (
                          <p className="mt-1 text-xs text-red-600">
                            {fieldErrors[`ticketCategories.${idx}.quantity`]}
                          </p>
                        )}
                      </div>

                      <div className="flex items-end justify-end sm:col-span-2 sm:pt-6">
                        <button
                          type="button"
                          disabled={
                            ticketCategories.length <= 1 || cat.sold > 0
                          }
                          onClick={() => removeTicketCategory(idx)}
                          className="rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step navigation footer */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf2f4] pt-5">
            <div>
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => goToStep((step - 1) as 1 | 2)}
                  className="rounded-xl border border-[#dbe4e8] bg-white px-4 py-2 text-sm font-semibold text-[#0f172a] hover:bg-[#f3f7f8]"
                >
                  Previous step
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              {step < 3 ? (
                <button
                  type="button"
                  disabled={uploadingField !== null}
                  onClick={() => goToStep((step + 1) as 2 | 3)}
                  className="rounded-xl bg-[#0d9488] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#0f766e] disabled:opacity-60"
                >
                  Continue to {step === 1 ? "Media" : "Tickets"} →
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSave}
                  className="rounded-xl bg-[#0d9488] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#0f766e] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting
                    ? mode === "create"
                      ? "Creating event..."
                      : "Saving changes..."
                    : mode === "create"
                      ? "Create event"
                      : "Save event changes"}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Live event summary preview card */}
        <aside className="xl:col-span-4">
          <div className="sticky top-6 overflow-hidden rounded-2xl border border-[#dbe4e8] bg-white shadow-xs">
            <div className="relative h-32 bg-gradient-to-br from-[#0f172a] via-[#112432] to-[#0d9488]">
              {banner && (
                <img
                  src={banner}
                  alt="Live banner preview"
                  className="h-full w-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/80 via-[#0f172a]/25 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-xs">
                  {category || "Category"}
                </span>
                <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-100">
                  {initialEvent?.status || "Draft"}
                </span>
              </div>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex items-center gap-3">
                {logo ? (
                  <img
                    src={logo}
                    alt="Live logo preview"
                    className="h-11 w-11 shrink-0 rounded-xl border border-[#dbe4e8] object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f0fdfa] text-xs font-bold text-[#0d9488]">
                    {(name || "EV").slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-base font-bold text-[#0f172a]">
                    {name || "Your event title"}
                  </p>
                  <p className="truncate text-xs text-[#64748b]">
                    By {organizer || organization.name}
                  </p>
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-[#edf2f4] bg-[#f8fbfb] p-3.5 text-xs text-[#475569]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#64748b]">Date</span>
                  <span className="font-semibold text-[#0f172a]">
                    {formatPreviewDate(date)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#64748b]">Time</span>
                  <span className="font-semibold text-[#0f172a]">
                    {startTime} – {endTime}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#64748b]">Format</span>
                  <span className="font-semibold capitalize text-[#0f172a]">
                    {eventMode === "online" ? "Online" : venue || "Offline"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#64748b]">Capacity</span>
                  <span className="font-semibold text-[#0f172a]">
                    {Number(maxRegistrations) || 0} max seats
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#0f172a]">
                  Ticket passes ({ticketCategories.length})
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {ticketCategories.map((cat) => (
                    <span
                      key={cat.id}
                      className="rounded-lg border border-[#dbe4e8] bg-[#f8fbfb] px-2.5 py-1 text-[11px] font-medium text-[#0f172a]"
                    >
                      {cat.name || "Untitled"} · {cat.quantity || 0}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
