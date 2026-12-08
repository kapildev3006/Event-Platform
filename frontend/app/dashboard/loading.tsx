export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-28 rounded-2xl border border-[#dde3ea] bg-white p-6" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-24 rounded-2xl border border-[#dde3ea] bg-white" />
        <div className="h-24 rounded-2xl border border-[#dde3ea] bg-white" />
        <div className="h-24 rounded-2xl border border-[#dde3ea] bg-white" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-64 rounded-2xl border border-[#dde3ea] bg-white" />
        <div className="h-64 rounded-2xl border border-[#dde3ea] bg-white" />
      </div>
    </div>
  );
}
