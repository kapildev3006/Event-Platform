import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";

export default function EventNotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f3f7f8] text-[#0f172a]">
      <header className="border-b border-[#dbe4e8] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <BrandMark href="/" />
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="max-w-md rounded-2xl border border-[#dbe4e8] bg-white p-8 text-center shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0d9488]">
            404
          </p>
          <h1 className="mt-2 text-2xl font-bold text-[#0f172a]">
            Event not found
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            We could not find an event at this URL. Double-check the link with
            the organizer.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-xl bg-[#0d9488] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0f766e]"
          >
            Go to Gatherly home
          </Link>
        </div>
      </main>
    </div>
  );
}
