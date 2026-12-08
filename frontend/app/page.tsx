import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6f8] text-[#14213d]">
      <header className="border-b border-[#dde3ea] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="text-xl font-bold tracking-tight text-[#14213d]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Gatherly
          </Link>
          <nav className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg border border-[#dde3ea] bg-white px-4 py-2 text-sm font-medium text-[#14213d] transition-colors hover:bg-[#f4f6f8]"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-[#2f4bff] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#243cd6]"
            >
              Create organization account
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-2xl">
            <p className="inline-block rounded-full border border-[#dde3ea] bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#2f4bff]">
              Event management & registration
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-[#14213d] sm:text-5xl">
              Publish event pages and manage registrations in one place
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-[#475569]">
              Build custom event landing pages without writing code, configure
              your own registration questions and ticket limits, and keep track
              of every participant from your organization dashboard.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/signup"
                className="rounded-lg bg-[#2f4bff] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#243cd6]"
              >
                Create organization account
              </Link>
              <Link
                href="/login"
                className="rounded-lg border border-[#dde3ea] bg-white px-6 py-3 text-sm font-semibold text-[#14213d] transition-colors hover:bg-[#eef2f6]"
              >
                Sign in to dashboard
              </Link>
            </div>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-3">
            <div className="rounded-xl border border-[#dde3ea] bg-white p-6">
              <h2 className="text-lg font-semibold text-[#14213d]">
                Landing page builder
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                Pick a layout template, edit schedule, speaker, sponsor, and FAQ
                sections, customize colors and fonts, and preview before going
                live.
              </p>
            </div>
            <div className="rounded-xl border border-[#dde3ea] bg-white p-6">
              <h2 className="text-lg font-semibold text-[#14213d]">
                Dynamic registration forms
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                Collect the exact details your event needs using text, email,
                phone, dropdown, radio, checkbox, and date fields with
                validation.
              </p>
            </div>
            <div className="rounded-xl border border-[#dde3ea] bg-white p-6">
              <h2 className="text-lg font-semibold text-[#14213d]">
                Ticket limits & CSV export
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                Control seats across free ticket categories, prevent overselling
                automatically, and search or export participant records anytime.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#dde3ea] bg-white py-6">
        <div className="mx-auto max-w-6xl px-4 text-sm text-[#64748b] sm:px-6">
          Gatherly — Event Management &amp; Registration Platform
        </div>
      </footer>
    </div>
  );
}
