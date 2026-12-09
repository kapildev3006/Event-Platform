export default function PublicEventLoading() {
  return (
    <div className="min-h-screen bg-[#f3f7f8] animate-pulse">
      <div className="h-64 bg-slate-200" />
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="h-44 rounded-2xl bg-white" />
          <div className="h-44 rounded-2xl bg-white" />
        </div>
        <div className="h-96 rounded-2xl bg-white lg:col-span-5" />
      </div>
    </div>
  );
}
