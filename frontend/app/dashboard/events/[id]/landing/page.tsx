import Link from "next/link";
import { requireServerSession, serverBackendGet } from "@/lib/auth";
import { EventDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EventLandingBuilderPlaceholderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireServerSession();
  const { id } = await params;

  let eventName = "Event";
  try {
    const data = await serverBackendGet<{ event: EventDTO }>(`/api/events/${id}`);
    eventName = data.event.name;
  } catch {
    // Fallback title handled below
  }

  return (
    <div className="rounded-2xl border border-[#dbe4e8] bg-white p-8 text-center">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#0d9488]">
        Phase 4
      </p>
      <h1 className="mt-2 text-2xl font-bold text-[#0f172a]">
        Landing page builder — {eventName}
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#475569]">
        The no-code landing page builder (templates, customizable sections,
        brand colors, fonts, and preview) will be implemented in Phase 4.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href={`/dashboard/events/${id}/edit`}
          className="rounded-lg border border-[#dbe4e8] bg-white px-4 py-2 text-sm font-semibold text-[#0f172a] hover:bg-[#f3f7f8]"
        >
          Back to event details
        </Link>
        <Link
          href="/dashboard/events"
          className="rounded-lg bg-[#0d9488] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f766e]"
        >
          All events
        </Link>
      </div>
    </div>
  );
}
