import { DashboardNav } from "@/components/DashboardNav";
import { requireServerSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organization = await requireServerSession();

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f7f8] text-[#0f172a] lg:flex-row">
      <DashboardNav organization={organization} />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
