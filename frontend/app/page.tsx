import Image from "next/image";
import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { getServerSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const organization = await getServerSession();

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f7f8] text-[#0f172a]">
      {/* Top navigation bar */}
      <header className="sticky top-0 z-30 border-b border-[#dbe4e8]/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-10">
            <BrandMark href="/" badgeClassName="bg-[#0d9488]" />

            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-7 text-sm font-medium text-[#475569] md:flex"
            >
              <a
                href="#features"
                className="inline-flex items-center gap-1 transition-colors hover:text-[#0f172a]"
              >
                Features
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </a>
              <a
                href="#preview"
                className="inline-flex items-center gap-1 transition-colors hover:text-[#0f172a]"
              >
                Templates
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </a>
              <a
                href="#workflow"
                className="transition-colors hover:text-[#0f172a]"
              >
                Workflow
              </a>
              <a
                href="#footer"
                className="transition-colors hover:text-[#0f172a]"
              >
                About
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {organization ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d9488] px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-[#0d9488]/25 transition-all hover:bg-[#0f766e]"
              >
                Open dashboard
                <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-xl border border-[#dbe4e8] bg-white px-4 py-2 text-sm font-medium text-[#0f172a] shadow-2xs transition-colors hover:bg-[#f0fdfa]"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d9488] px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-[#0d9488]/25 transition-all hover:bg-[#0f766e] sm:px-5"
                >
                  <span>Create organization account</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative flex-1 overflow-x-clip">
        {/* Soft atmospheric teal-cyan backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(ellipse_at_top_right,rgba(13,148,136,0.16),rgba(45,212,191,0.10)_40%,transparent_70%)]"
        />

        {/* Hero section */}
        <section className="relative mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Hero left copy */}
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#99f6e4] bg-[#f0fdfa] px-3.5 py-1 text-xs font-semibold text-[#0f766e]">
                <span
                  className="h-2 w-2 rounded-full bg-[#0d9488]"
                  aria-hidden="true"
                />
                Event management &amp; registration
              </span>

              <h1 className="mt-5 text-4xl font-bold leading-[1.06] tracking-tight text-[#0f172a] sm:text-[50px]">
                Publish event pages and manage registrations in one place
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-[#475569] sm:text-[17px]">
                Build stunning event landing pages, collect registrations, and
                track your event&apos;s success with ease.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                {organization ? (
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0d9488] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#0d9488]/25 transition-all hover:bg-[#0f766e]"
                  >
                    Go to {organization.name} dashboard
                    <span aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/signup"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0d9488] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#0d9488]/25 transition-all hover:bg-[#0f766e]"
                    >
                      Create organization account
                      <span aria-hidden="true">→</span>
                    </Link>
                    <a
                      href="#workflow"
                      className="inline-flex items-center gap-2.5 rounded-xl border border-[#dbe4e8] bg-white px-5 py-3 text-sm font-semibold text-[#0f172a] shadow-xs transition-colors hover:bg-[#f0fdfa]"
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#ccfbf1] text-[#0d9488]">
                        <svg
                          width="10"
                          height="10"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </span>
                      How it works
                    </a>
                  </>
                )}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-[#475569]">
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#0d9488] text-white">
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                  No-code page builder
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#0d9488] text-white">
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                  Custom form builder
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#0d9488] text-white">
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                  Real-time analytics
                </span>
              </div>
            </div>

            {/* Hero right tilted floating event preview card */}
            <div id="preview" className="relative py-4 lg:col-span-6">
              {/* Curved organic teal-mint blob behind card */}
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute -left-8 -top-6 h-[115%] w-[115%]"
                viewBox="0 0 560 400"
                fill="none"
              >
                <defs>
                  <linearGradient id="blobGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#99f6e4" stopOpacity="0.7" />
                    <stop offset="55%" stopColor="#2dd4bf" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#ccfbf1" stopOpacity="0.25" />
                  </linearGradient>
                </defs>
                <path
                  d="M65 250C15 170 95 75 215 65C335 55 460 15 510 95C560 175 515 315 385 350C255 385 115 330 65 250Z"
                  fill="url(#blobGrad)"
                />
              </svg>

              {/* Sparkle burst top-right */}
              <svg
                aria-hidden="true"
                className="absolute -right-1 top-1 z-20 hidden h-9 w-9 text-[#0d9488] sm:block"
                viewBox="0 0 36 36"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
              >
                <path d="M12 6l3 7" />
                <path d="M25 8l-5 6" />
                <path d="M31 19l-7 1" />
              </svg>

              <div className="relative overflow-hidden rounded-3xl border border-[#dbe4e8] bg-white p-3 shadow-2xl shadow-[#0f172a]/12 transition-transform duration-300 lg:rotate-[2deg] lg:hover:rotate-0">
                {/* Banner photograph */}
                <div className="relative h-44 w-full overflow-hidden rounded-2xl bg-[#0f172a]">
                  <Image
                    src="/images/techfest-banner.jpg"
                    alt="TechFest Summit 2027 conference auditorium"
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 540px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/90 via-[#0f172a]/45 to-[#0f172a]/20" />

                  <div className="relative flex h-full flex-col justify-between p-5 text-white">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0d9488]/90 px-3 py-1 text-[11px] font-semibold text-white shadow-xs">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <rect x="3" y="4" width="18" height="17" rx="2" />
                          <path d="M16 2v4M8 2v4M3 10h18" />
                        </svg>
                        Tech &amp; Innovation
                      </span>
                    </div>

                    <div>
                      <h2 className="text-2xl font-bold tracking-tight text-white">
                        TechFest Summit 2027
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-200">
                        Innovate. Build. Grow.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Lower stats & ticket chips */}
                <div className="space-y-4 px-3 pb-3 pt-4">
                  <div className="grid grid-cols-3 gap-2 sm:gap-4">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f0fdfa] text-[#0d9488]">
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <rect x="3" y="4" width="18" height="17" rx="2" />
                          <path d="M16 2v4M8 2v4M3 10h18" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#64748b]">Event date</p>
                        <p className="truncate text-xs font-bold text-[#0f172a] sm:text-sm">
                          Mar 14, 2027
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f0fdfa] text-[#0d9488]">
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#64748b]">Location</p>
                        <p className="truncate text-xs font-bold text-[#0f172a] sm:text-sm">
                          New Delhi
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#64748b]">
                          Remaining seats
                        </p>
                        <p className="truncate text-xs font-bold text-[#0f172a] sm:text-sm">
                          184 / 250
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Progress track */}
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#e2ecee]">
                    <div className="h-full w-[72%] rounded-full bg-[#0d9488]" />
                  </div>

                  {/* Ticket categories */}
                  <div>
                    <p className="text-xs font-bold text-[#0f172a]">
                      Ticket categories
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="rounded-lg border border-[#dbe4e8] bg-[#f8fbfb] px-3 py-1 text-xs font-medium text-[#0f172a]">
                        Student Pass · Free
                      </span>
                      <span className="rounded-lg border border-[#dbe4e8] bg-[#f8fbfb] px-3 py-1 text-xs font-medium text-[#0f172a]">
                        General · Free
                      </span>
                      <span className="rounded-lg border border-[#dbe4e8] bg-[#f8fbfb] px-3 py-1 text-xs font-medium text-[#0f172a]">
                        VIP · Free
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Feature cards with custom right-side mini illustrations */}
        <section
          id="features"
          className="relative mx-auto max-w-6xl px-4 pb-10 sm:px-6 sm:pb-12"
        >
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Card 1 */}
            <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#dbe4e8] bg-white p-6 shadow-sm shadow-[#0f172a]/5 transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0fdfa] text-[#0d9488]">
                    <svg
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m14.7 6.3 1-1a2.12 2.12 0 1 1 3 3l-1 1" />
                      <path d="m3 21 9-9" />
                      <path d="m12 6 6 6" />
                      <path d="m5 11 4 4" />
                    </svg>
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-[#0f172a]">
                    Landing page builder
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569] sm:text-sm">
                    Create beautiful event pages with our no-code editor.
                    Customize design, add sections and preview before
                    publishing.
                  </p>
                </div>

                {/* Tilted browser mockup illustration */}
                <svg
                  aria-hidden="true"
                  className="-mr-2 h-28 w-28 shrink-0"
                  viewBox="0 0 112 112"
                  fill="none"
                >
                  <g transform="rotate(6 56 56)">
                    <rect
                      x="14"
                      y="20"
                      width="84"
                      height="64"
                      rx="10"
                      fill="#f8fbfb"
                      stroke="#d5e3e6"
                      strokeWidth="2"
                    />
                    <rect
                      x="20"
                      y="27"
                      width="72"
                      height="10"
                      rx="4"
                      fill="#e6f7f5"
                    />
                    <circle cx="27" cy="32" r="2" fill="#0d9488" />
                    <circle cx="34" cy="32" r="2" fill="#5eead4" />
                    <rect
                      x="20"
                      y="43"
                      width="38"
                      height="32"
                      rx="6"
                      fill="#ccfbf1"
                    />
                    <path
                      d="M25 68l9-11 7 6 6-5 6 10H25z"
                      fill="#0d9488"
                      opacity="0.75"
                    />
                    <rect
                      x="64"
                      y="45"
                      width="24"
                      height="6"
                      rx="3"
                      fill="#99f6e4"
                    />
                    <rect
                      x="64"
                      y="56"
                      width="20"
                      height="5"
                      rx="2.5"
                      fill="#e2e8f0"
                    />
                    <rect
                      x="64"
                      y="66"
                      width="22"
                      height="8"
                      rx="4"
                      fill="#0d9488"
                    />
                  </g>
                  <path
                    d="M84 68l13 7-6 2.5-2.5 6-4.5-15.5z"
                    fill="#0f172a"
                    stroke="white"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M90 14l2 5M98 19l-4 3M102 27l-5 0"
                    stroke="#0d9488"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <Link
                href={organization ? "/dashboard" : "/signup"}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0d9488] transition-colors group-hover:text-[#0f766e]"
              >
                Learn more <span aria-hidden="true">→</span>
              </Link>
            </article>

            {/* Card 2 */}
            <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#dbe4e8] bg-white p-6 shadow-sm shadow-[#0f172a]/5 transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                    <svg
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="4" y="4" width="16" height="16" rx="3" />
                      <path d="M8 9h8M8 13h8M8 17h5" />
                    </svg>
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-[#0f172a]">
                    Dynamic registration forms
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569] sm:text-sm">
                    Collect exactly the information you need with flexible form
                    fields and validation.
                  </p>
                </div>

                {/* Tilted form checklist illustration */}
                <svg
                  aria-hidden="true"
                  className="-mr-2 h-28 w-28 shrink-0"
                  viewBox="0 0 112 112"
                  fill="none"
                >
                  <g transform="rotate(-7 56 56)">
                    <rect
                      x="22"
                      y="16"
                      width="62"
                      height="76"
                      rx="10"
                      fill="#f8fbfb"
                      stroke="#d5e3e6"
                      strokeWidth="2"
                    />
                    <rect
                      x="31"
                      y="28"
                      width="12"
                      height="12"
                      rx="4"
                      fill="#0d9488"
                    />
                    <path
                      d="M34 34l2.5 2.5L40 31.5"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <rect
                      x="48"
                      y="32"
                      width="26"
                      height="5"
                      rx="2.5"
                      fill="#99f6e4"
                    />

                    <rect
                      x="31"
                      y="47"
                      width="12"
                      height="12"
                      rx="4"
                      fill="#0d9488"
                    />
                    <path
                      d="M34 53l2.5 2.5L40 50.5"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <rect
                      x="48"
                      y="51"
                      width="22"
                      height="5"
                      rx="2.5"
                      fill="#99f6e4"
                    />

                    <rect
                      x="31"
                      y="66"
                      width="12"
                      height="12"
                      rx="4"
                      fill="#e2e8f0"
                    />
                    <rect
                      x="48"
                      y="70"
                      width="20"
                      height="5"
                      rx="2.5"
                      fill="#e2e8f0"
                    />
                  </g>
                  <circle cx="80" cy="79" r="14" fill="#0f766e" />
                  <path
                    d="M80 73v12M74 79h12"
                    stroke="white"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M90 15l2 5M98 20l-4 3"
                    stroke="#0d9488"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <Link
                href={organization ? "/dashboard" : "/signup"}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0d9488] transition-colors group-hover:text-[#0f766e]"
              >
                Learn more <span aria-hidden="true">→</span>
              </Link>
            </article>

            {/* Card 3 */}
            <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#dbe4e8] bg-white p-6 shadow-sm shadow-[#0f172a]/5 transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <svg
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M4 20V10" />
                      <path d="M10 20V4" />
                      <path d="M16 20v-6" />
                      <path d="M22 20v-9" />
                    </svg>
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-[#0f172a]">
                    Track &amp; export data
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569] sm:text-sm">
                    View real-time statistics, manage registrations and export
                    data in CSV format for your analysis.
                  </p>
                </div>

                {/* Tilted analytics chart illustration */}
                <svg
                  aria-hidden="true"
                  className="-mr-2 h-28 w-28 shrink-0"
                  viewBox="0 0 112 112"
                  fill="none"
                >
                  <g transform="rotate(-5 56 56)">
                    <rect
                      x="14"
                      y="22"
                      width="84"
                      height="66"
                      rx="10"
                      fill="#f8fbfb"
                      stroke="#d5e3e6"
                      strokeWidth="2"
                    />
                    <rect
                      x="25"
                      y="58"
                      width="10"
                      height="20"
                      rx="3"
                      fill="#99f6e4"
                    />
                    <rect
                      x="41"
                      y="50"
                      width="10"
                      height="28"
                      rx="3"
                      fill="#2dd4bf"
                    />
                    <rect
                      x="57"
                      y="40"
                      width="10"
                      height="38"
                      rx="3"
                      fill="#0d9488"
                    />
                    <rect
                      x="73"
                      y="30"
                      width="10"
                      height="48"
                      rx="3"
                      fill="#0f172a"
                    />
                    <path
                      d="M24 49c18-5 34-14 55-26"
                      stroke="#f59e0b"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M72 22l9 0-2 8"
                      stroke="#f59e0b"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                </svg>
              </div>

              <Link
                href={organization ? "/dashboard" : "/login"}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0d9488] transition-colors group-hover:text-[#0f766e]"
              >
                Learn more <span aria-hidden="true">→</span>
              </Link>
            </article>
          </div>
        </section>

        {/* Bottom tinted workflow banner */}
        <section
          id="workflow"
          className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 sm:pb-18"
        >
          <div className="rounded-3xl border border-[#cce7e4] bg-gradient-to-r from-[#ecfaf8] via-[#f3fbfa] to-[#e4f5f3] p-6 sm:p-9">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="relative lg:col-span-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0d9488] shadow-2xs">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#0d9488]"
                    aria-hidden="true"
                  />
                  Simple workflow
                </span>

                <h2 className="mt-3.5 text-2xl font-bold leading-snug text-[#0f172a] sm:text-[26px]">
                  From organizer signup to live registrations in minutes
                </h2>

                <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                  Follow these easy steps to create, publish and manage your
                  event.
                </p>

                {/* Curved connector arrow */}
                <svg
                  aria-hidden="true"
                  className="mt-3 hidden h-9 w-24 text-[#0d9488] lg:block"
                  viewBox="0 0 96 36"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M6 26c22-20 52-20 80-4" />
                  <path d="M78 14l9 8-10 4" strokeLinejoin="round" />
                </svg>
              </div>

              <div className="lg:col-span-8">
                <div className="flex flex-col items-stretch gap-5 pt-3 sm:flex-row sm:items-center sm:gap-3">
                  {/* Step 1 */}
                  <div className="relative flex-1 rounded-2xl border border-[#d6e7e5] bg-white px-4 pb-5 pt-7 text-center shadow-sm shadow-[#0f172a]/5">
                    <span className="absolute -top-3.5 left-4 flex h-7 w-7 items-center justify-center rounded-full bg-[#0d9488] text-xs font-bold text-white shadow-sm">
                      1
                    </span>
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#f0fdfa] text-[#0d9488]">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
                      </svg>
                    </div>
                    <h3 className="mt-3.5 text-sm font-bold text-[#0f172a]">
                      Create your account
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                      Sign up with your organization details.
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className="hidden shrink-0 text-lg text-[#94a3b8] sm:inline"
                  >
                    →
                  </span>

                  {/* Step 2 */}
                  <div className="relative flex-1 rounded-2xl border border-[#d6e7e5] bg-white px-4 pb-5 pt-7 text-center shadow-sm shadow-[#0f172a]/5">
                    <span className="absolute -top-3.5 left-4 flex h-7 w-7 items-center justify-center rounded-full bg-[#0d9488] text-xs font-bold text-white shadow-sm">
                      2
                    </span>
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#f0fdfa] text-[#0d9488]">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="3" y="4" width="18" height="17" rx="2" />
                        <path d="M16 2v4M8 2v4M3 10h18" />
                      </svg>
                    </div>
                    <h3 className="mt-3.5 text-sm font-bold text-[#0f172a]">
                      Create your event
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                      Add details and customize your event page.
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className="hidden shrink-0 text-lg text-[#94a3b8] sm:inline"
                  >
                    →
                  </span>

                  {/* Step 3 */}
                  <div className="relative flex-1 rounded-2xl border border-[#d6e7e5] bg-white px-4 pb-5 pt-7 text-center shadow-sm shadow-[#0f172a]/5">
                    <span className="absolute -top-3.5 left-4 flex h-7 w-7 items-center justify-center rounded-full bg-[#0d9488] text-xs font-bold text-white shadow-sm">
                      3
                    </span>
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#f0fdfa] text-[#0d9488]">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M13.5 3.1c-3.7 1.3-6.4 4.5-7 8.4l-2.8 1.4a1 1 0 0 0-.3 1.6l2.6 2.6a1 1 0 0 0 1.6-.3l1.4-2.8c3.9-.6 7.1-3.3 8.4-7L19 3l-5.5.1ZM14.5 9.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z" />
                      </svg>
                    </div>
                    <h3 className="mt-3.5 text-sm font-bold text-[#0f172a]">
                      Publish &amp; start
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                      Share your event link and start getting registrations.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="footer" className="border-t border-[#dbe4e8] bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-[#64748b] sm:flex-row sm:px-6">
          <div className="flex flex-wrap items-center gap-4">
            <BrandMark href="/" badgeClassName="bg-[#0d9488]" />
            <span className="text-[#cbd5e1]">|</span>
            <span>© 2026 Gatherly. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-4">
            <span>Built with Next.js, Express, and MongoDB</span>
            <div className="flex items-center gap-2.5 text-[#64748b]">
              <a
                href="#features"
                aria-label="Platform features"
                className="rounded-md p-1 transition-colors hover:bg-[#f0fdfa] hover:text-[#0f172a]"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 2A10 10 0 0 0 8.84 21.5c.5.08.66-.22.66-.48v-1.7c-2.73.6-3.3-1.16-3.3-1.16-.45-1.14-1.1-1.44-1.1-1.44-.9-.62.07-.6.07-.6 1 .07 1.52 1.03 1.52 1.03.88 1.52 2.32 1.08 2.88.82.09-.64.35-1.08.63-1.33-2.18-.25-4.47-1.09-4.47-4.86 0-1.07.38-1.95 1.01-2.64-.1-.25-.44-1.26.1-2.63 0 0 .83-.26 2.72 1.01a9.4 9.4 0 0 1 4.96 0c1.89-1.27 2.72-1.01 2.72-1.01.54 1.37.2 2.38.1 2.63.63.69 1.01 1.57 1.01 2.64 0 3.78-2.3 4.61-4.49 4.85.36.31.68.91.68 1.84v2.73c0 .27.16.57.67.48A10 10 0 0 0 12 2Z" />
                </svg>
              </a>
              <a
                href="#workflow"
                aria-label="Workflow overview"
                className="rounded-md p-1 transition-colors hover:bg-[#f0fdfa] hover:text-[#0f172a]"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14Zm-2.5 14v-4.3c0-2.06-1.1-3.02-2.57-3.02a2.22 2.22 0 0 0-2 1.1h-.03v-.94H9.67c.03.63 0 6.16 0 6.16h2.23v-3.44c0-.18.01-.37.07-.5a1.22 1.22 0 0 1 1.15-.82c.81 0 1.14.62 1.14 1.53V17h2.24ZM6.89 8.92a1.29 1.29 0 1 0 0-2.58 1.29 1.29 0 0 0 0 2.58Zm1.12 8.08V10.8H5.77V17h2.24Z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
