export default function EventWorkspaceLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-28 rounded-2xl border border-[#dbe4e8] bg-white p-6" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-28 rounded-2xl border border-[#dbe4e8] bg-white" />
        <div className="h-28 rounded-2xl border border-[#dbe4e8] bg-white" />
        <div className="h-28 rounded-2xl border border-[#dbe4e8] bg-white" />
      </div>
      <div className="h-72 rounded-2xl border border-[#dbe4e8] bg-white" />
    </div>
  );
}
