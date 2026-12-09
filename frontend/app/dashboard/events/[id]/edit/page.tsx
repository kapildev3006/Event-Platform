import Link from "next/link";
import { EventWizardForm } from "@/components/EventWizardForm";
import { requireServerSession, serverBackendGet } from "@/lib/auth";
import { EventDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditEventPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; step?: string }>;
}) {
  const organization = await requireServerSession();
  const { id } = await params;
  const { created, step } = await searchParams;

  let event: EventDTO | null = null;
  let error = "";

  try {
    const data = await serverBackendGet<{ event: EventDTO }>(`/api/events/${id}`);
    event = data.event;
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

  const parsedStep = step === "2" ? 2 : step === "3" ? 3 : 1;

  return (
    <EventWizardForm
      mode="edit"
      organization={organization}
      initialEvent={event}
      justCreated={created === "1"}
      initialStep={parsedStep}
    />
  );
}
