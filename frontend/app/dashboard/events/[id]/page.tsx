import Link from "next/link";
import { EventManagementClient } from "@/components/EventManagementClient";
import { requireServerSession, serverBackendGet } from "@/lib/auth";
import { EventDTO, EventManagementData } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EventManagementPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireServerSession();
  const { id } = await params;

  let event: EventDTO | null = null;
  let initialData: EventManagementData = {
    stats: {
      totalRegistered: 0,
      maxRegistrations: 0,
      seatsRemaining: 0,
      categories: [],
    },
    registrations: [],
  };
  let error = "";

  try {
    const [eventRes, regRes] = await Promise.all([
      serverBackendGet<{ event: EventDTO }>(`/api/events/${id}`),
      serverBackendGet<EventManagementData>(`/api/events/${id}/registrations`),
    ]);
    event = eventRes.event;
    initialData = regRes;
  } catch (err) {
    error = err instanceof Error ? err.message : "Could not load event.";
  }

  if (!event) {
    return (
      <div className="rounded-2xl border border-[#dbe4e8] bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-[#0f172a]">Event not found</h1>
        <p className="mt-2 text-sm text-[#475569]">
          {error || "This event does not exist or belongs to another account."}
        </p>
        <Link
          href="/dashboard/events"
          className="mt-4 inline-block rounded-lg bg-[#0d9488] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f766e]"
        >
          Back to events
        </Link>
      </div>
    );
  }

  return (
    <EventManagementClient
      initialEvent={event}
      initialData={initialData}
      initialError={error}
    />
  );
}
