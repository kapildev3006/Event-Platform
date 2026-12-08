import { EventWizardForm } from "@/components/EventWizardForm";
import { requireServerSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function NewEventPage() {
  const organization = await requireServerSession();

  return <EventWizardForm mode="create" organization={organization} />;
}
