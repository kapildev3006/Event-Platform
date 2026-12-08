import { DashboardOverviewClient } from "@/components/DashboardOverviewClient";
import { requireServerSession, serverBackendGet } from "@/lib/auth";
import { DashboardData } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  await requireServerSession();

  let data: DashboardData | null = null;
  let loadError = "";

  try {
    data = await serverBackendGet<DashboardData>("/api/dashboard");
  } catch (err) {
    loadError =
      err instanceof Error ? err.message : "Could not load dashboard metrics.";
  }

  return <DashboardOverviewClient data={data} loadError={loadError} />;
}
