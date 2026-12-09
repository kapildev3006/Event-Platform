import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { EventLandingView } from "@/components/EventLandingView";
import { PublicRegistrationCard } from "@/components/PublicRegistrationCard";
import { EventDTO, PublicRegistrationState } from "@/lib/types";

export const dynamic = "force-dynamic";

interface PublicEventResponse {
  state: PublicRegistrationState;
  event: EventDTO;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const backendUrl = process.env.BACKEND_URL || "http://localhost:4000";

  try {
    const res = await fetch(
      `${backendUrl}/api/public/events/${encodeURIComponent(slug)}`,
      { cache: "no-store" }
    );
    if (!res.ok) {
      return { title: "Event — Gatherly" };
    }
    const data = (await res.json()) as PublicEventResponse;
    if (data.state === "unpublished") {
      return { title: `${data.event.name} — Gatherly` };
    }
    const title = data.event.landingPage?.headline || data.event.name;
    const description =
      data.event.landingPage?.tagline || data.event.description;
    return {
      title: `${title} — Gatherly`,
      description: description?.slice(0, 160),
    };
  } catch {
    return { title: "Event — Gatherly" };
  }
}

export default async function PublicEventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const backendUrl = process.env.BACKEND_URL || "http://localhost:4000";

  let payload: PublicEventResponse | null = null;
  let fetchError = "";

  try {
    const res = await fetch(
      `${backendUrl}/api/public/events/${encodeURIComponent(slug)}`,
      { cache: "no-store" }
    );

    if (res.status === 404) {
      notFound();
    }

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      fetchError = errBody.error || "Could not load event page.";
    } else {
      payload = (await res.json()) as PublicEventResponse;
    }
  } catch {
    fetchError = "Could not connect to the event server right now.";
  }

  if (fetchError || !payload) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f3f7f8] px-4 text-center">
        <div className="max-w-md rounded-2xl border border-[#dbe4e8] bg-white p-8 shadow-xs">
          <h1 className="text-xl font-bold text-[#0f172a]">
            Unable to load event
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            {fetchError || "Please try refreshing the page in a moment."}
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-xl bg-[#0d9488] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f766e]"
          >
            Go home
          </Link>
        </div>
      </div>
    );
  }

  if (payload.state === "unpublished") {
    return (
      <div className="min-h-screen flex flex-col bg-[#f3f7f8] text-[#0f172a]">
        <header className="border-b border-[#dbe4e8] bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
            <BrandMark href="/" />
          </div>
        </header>
        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <div className="max-w-md rounded-2xl border border-[#dbe4e8] bg-white p-8 text-center shadow-xs">
            <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              Unpublished
            </span>
            <h1 className="mt-3 text-2xl font-bold text-[#0f172a]">
              {payload.event.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              This event page is not published yet. Check back soon or contact{" "}
              <span className="font-medium text-[#0f172a]">
                {payload.event.organizer}
              </span>{" "}
              for updates.
            </p>
            <Link
              href="/"
              className="mt-6 inline-block rounded-xl border border-[#dbe4e8] bg-white px-4 py-2 text-sm font-semibold text-[#0f172a] hover:bg-[#f3f7f8]"
            >
              Back to Gatherly
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f7f8]">
      <EventLandingView
        event={payload.event}
        registrationSlot={
          <PublicRegistrationCard
            event={payload.event}
            registrationState={payload.state}
          />
        }
      />

      <footer className="border-t border-[#e2e8f0] bg-white py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 text-xs text-[#64748b] sm:px-8">
          <span>
            Powered by{" "}
            <Link href="/" className="font-semibold text-[#0d9488] hover:underline">
              Gatherly
            </Link>
          </span>
          <span>Organizer: {payload.event.organizer}</span>
        </div>
      </footer>
    </div>
  );
}
