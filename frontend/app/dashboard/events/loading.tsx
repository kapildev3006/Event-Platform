export default function EventsLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-9 w-40 rounded-lg bg-slate-200" />
        <div className="h-10 w-32 rounded-lg bg-slate-200" />
      </div>
      <div className="h-16 rounded-2xl border border-[#dde3ea] bg-white" />
      <div className="space-y-3">
        <div className="h-28 rounded-2xl border border-[#dde3ea] bg-white" />
        <div className="h-28 rounded-2xl border border-[#dde3ea] bg-white" />
      </div>
    </div>
  );
}
