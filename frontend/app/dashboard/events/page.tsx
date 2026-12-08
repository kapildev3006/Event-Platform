import { EventsListClient } from "@/components/EventsListClient";
import { requireServerSession, serverBackendGet } from "@/lib/auth";
import { EventDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardEventsPage() {
  await requireServerSession();

  let initialEvents: EventDTO[] = [];
  let initialError = "";

  try {
    const data = await serverBackendGet<{ events: EventDTO[] }>("/api/events");
    initialEvents = data.events;
  } catch (err) {
    initialError =
      err instanceof Error ? err.message : "Could not load events.";
  }

  return (
    <EventsListClient
      initialEvents={initialEvents}
      initialError={initialError}
    />
  );
}
