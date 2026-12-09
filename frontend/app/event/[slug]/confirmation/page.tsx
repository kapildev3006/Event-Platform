import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { ConfirmationData } from "@/lib/types";

export const dynamic = "force-dynamic";

function formatEventDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatAnswerValue(value: unknown): string {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value ?? "");
}

export default async function RegistrationConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ rid?: string; emailSent?: string }>;
}) {
  const { slug } = await params;
  const { rid, emailSent } = await searchParams;
  const backendUrl = process.env.BACKEND_URL || "http://localhost:4000";

  let confirmation: ConfirmationData | null = null;
  let error = "";

  if (!rid) {
    error = "Missing registration ID.";
  } else {
    try {
      const res = await fetch(
        `${backendUrl}/api/public/events/${encodeURIComponent(
          slug
        )}/confirmation?rid=${encodeURIComponent(rid)}`,
        { cache: "no-store" }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        error = data.error || "Registration confirmation not found.";
      } else {
        confirmation = data.confirmation as ConfirmationData;
      }
    } catch {
      error = "Could not load your registration confirmation.";
    }
  }

  if (error || !confirmation) {
    return (
      <div className="min-h-screen flex flex-col bg-[#f3f7f8] text-[#0f172a]">
        <header className="border-b border-[#dbe4e8] bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
            <BrandMark href="/" />
          </div>
        </header>
        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <div className="max-w-md rounded-2xl border border-[#dbe4e8] bg-white p-8 text-center shadow-xs">
            <h1 className="text-xl font-bold text-[#0f172a]">
              Confirmation unavailable
            </h1>
            <p className="mt-2 text-sm text-[#475569]">{error}</p>
            <Link
              href={`/event/${slug}`}
              className="mt-6 inline-block rounded-xl bg-[#0d9488] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0f766e]"
            >
              Back to event page
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const primaryColor = confirmation.event.primaryColor || "#0d9488";

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f7f8] text-[#0f172a]">
      <header className="border-b border-[#dbe4e8] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <BrandMark href="/" />
          <Link
            href={`/event/${slug}`}
            className="text-xs font-semibold text-[#0d9488] hover:underline"
          >
            ← Event page
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:px-6">
        <div className="overflow-hidden rounded-2xl border border-[#dbe4e8] bg-white shadow-sm">
          <div
            className="px-6 py-7 text-white sm:px-8"
            style={{
              background: `linear-gradient(135deg, #0f172a 0%, ${primaryColor} 100%)`,
            }}
          >
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </div>
            <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
              Registration confirmed!
            </h1>
            <p className="mt-1.5 text-sm text-slate-200">
              You are registered for{" "}
              <span className="font-semibold text-white">
                {confirmation.event.name}
              </span>
              .
            </p>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            {/* Registration ID Box */}
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#99f6e4] bg-[#f0fdfa] p-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#0f766e]">
                  Registration ID
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-[#0f172a]">
                  {confirmation.registrationId}
                </p>
              </div>
              <span className="inline-flex w-fit rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0f766e] shadow-2xs">
                {confirmation.ticketCategoryName} · Free
              </span>
            </div>

            {confirmation.participantEmail && (
              <p className="text-xs leading-relaxed text-[#475569]">
                {emailSent === "1"
                  ? `A confirmation email has been sent to ${confirmation.participantEmail}.`
                  : `Registered email: ${confirmation.participantEmail}. Save your Registration ID above for event check-in.`}
              </p>
            )}

            {/* Event info */}
            <div className="grid gap-3 rounded-xl border border-[#edf2f4] bg-[#f8fbfb] p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-[#64748b]">Date</p>
                <p className="mt-0.5 font-semibold text-[#0f172a]">
                  {formatEventDate(confirmation.event.date)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#64748b]">Time</p>
                <p className="mt-0.5 font-semibold text-[#0f172a]">
                  {confirmation.event.startTime} – {confirmation.event.endTime}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#64748b]">Format</p>
                <p className="mt-0.5 font-semibold text-[#0f172a]">
                  {confirmation.event.mode === "online"
                    ? confirmation.event.venue || "Online event"
                    : confirmation.event.venue || "In-person"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#64748b]">Organizer</p>
                <p className="mt-0.5 font-semibold text-[#0f172a]">
                  {confirmation.event.organizer}
                </p>
              </div>
            </div>

            {/* Submitted responses */}
            {confirmation.answers.length > 0 && (
              <div>
                <h2 className="text-sm font-bold text-[#0f172a]">
                  Submitted details
                </h2>
                <dl className="mt-3 divide-y divide-[#edf2f4] rounded-xl border border-[#edf2f4]">
                  {confirmation.answers.map((item, idx) => (
                    <div
                      key={`ans-${idx}`}
                      className="flex flex-col justify-between gap-1 px-4 py-3 text-sm sm:flex-row sm:items-center"
                    >
                      <dt className="text-xs font-medium text-[#64748b]">
                        {item.label}
                      </dt>
                      <dd className="font-medium text-[#0f172a]">
                        {formatAnswerValue(item.value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Link
                href={`/event/${slug}`}
                className="rounded-xl border border-[#dbe4e8] bg-white px-4 py-2.5 text-sm font-semibold text-[#0f172a] hover:bg-[#f3f7f8]"
              >
                ← Back to event page
              </Link>
              <Link
                href="/"
                className="text-xs font-semibold text-[#0d9488] hover:underline"
              >
                Explore Gatherly
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
