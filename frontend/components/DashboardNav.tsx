"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { apiFetch } from "@/lib/api";
import { OrganizationDTO } from "@/lib/types";

interface DashboardNavProps {
  organization: OrganizationDTO;
}

export function DashboardNav({ organization }: DashboardNavProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [signingOut, setSigningOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    setSigningOut(true);
    setError("");
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign out.");
      setSigningOut(false);
    }
  }

  const initials = organization.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const isOverview = pathname === "/dashboard";
  const isNewEvent = pathname === "/dashboard/events/new";
  const isEvents =
    pathname === "/dashboard/events" ||
    (pathname.startsWith("/dashboard/events/") && !isNewEvent);

  const navItems = [
    {
      href: "/dashboard",
      label: "Overview",
      active: isOverview,
      icon: (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      ),
    },
    {
      href: "/dashboard/events",
      label: "Events",
      active: isEvents,
      icon: (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="17" rx="2.5" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      ),
    },
    {
      href: "/dashboard/events/new",
      label: "Create event",
      active: isNewEvent,
      icon: (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      ),
    },
  ];

  const pageTitle = isNewEvent
    ? "Create event"
    : isEvents
      ? "Events"
      : "Dashboard overview";

  return (
    <>
      {/* Desktop sticky sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#dbe4e8] bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:overflow-y-auto">
        <div>
          <div className="flex h-16 items-center gap-3 border-b border-[#edf2f4] px-5">
            <BrandMark href="/dashboard" />
          </div>
          <div className="border-b border-[#edf2f4] px-5 py-2.5">
            <p className="truncate text-xs font-medium text-[#64748b]">
              {organization.name}
            </p>
          </div>

          <div className="px-3 py-5">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8]">
              Workspace
            </p>
            <nav aria-label="Sidebar navigation" className="mt-2 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                    item.active
                      ? "bg-[#f0fdfa] text-[#0f766e] shadow-2xs ring-1 ring-[#ccfbf1]"
                      : "text-[#475569] hover:bg-[#f8fbfb] hover:text-[#0f172a]"
                  }`}
                >
                  <span
                    className={
                      item.active ? "text-[#0d9488]" : "text-[#64748b]"
                    }
                  >
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        {/* Organization profile & sign out footer */}
        <div className="border-t border-[#edf2f4] p-4">
          <div className="flex items-center gap-3 rounded-xl border border-[#edf2f4] bg-[#f8fbfb] p-3">
            {organization.logo ? (
              <img
                src={organization.logo}
                alt={`${organization.name} logo`}
                className="h-9 w-9 shrink-0 rounded-lg border border-[#dbe4e8] bg-white object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0d9488] text-xs font-bold text-white"
              >
                {initials || "OR"}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#0f172a]">
                {organization.name}
              </p>
              <p className="truncate text-[11px] text-[#64748b]">
                {organization.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#dbe4e8] bg-white px-3 py-2 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#f3f7f8] hover:text-[#0f172a] disabled:cursor-not-allowed disabled:opacity-60"
          >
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
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </aside>

      {/* Mobile & tablet top header */}
      <header className="sticky top-0 z-30 border-b border-[#dbe4e8] bg-white/90 backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <BrandMark href="/dashboard" />

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/events/new"
              className="rounded-lg bg-[#0d9488] px-3 py-1.5 text-xs font-semibold text-white"
            >
              Create event
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle dashboard menu"
              className="rounded-lg border border-[#dbe4e8] bg-white p-2 text-[#0f172a]"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#edf2f4] bg-white px-4 py-3">
            <nav aria-label="Mobile dashboard navigation" className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium ${
                    item.active
                      ? "bg-[#f0fdfa] text-[#0f766e]"
                      : "text-[#475569] hover:bg-[#f8fbfb]"
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-3 flex items-center justify-between border-t border-[#edf2f4] pt-3">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#0f172a]">
                  {organization.name}
                </p>
                <p className="truncate text-[11px] text-[#64748b]">
                  {organization.email}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                className="rounded-lg border border-[#dbe4e8] px-3 py-1.5 text-xs font-semibold text-[#0f172a]"
              >
                {signingOut ? "Signing out..." : "Sign out"}
              </button>
            </div>
          </div>
        )}
      </header>

      <div className="sr-only">{pageTitle}</div>

      {error && (
        <div
          role="alert"
          className="fixed bottom-4 right-4 z-50 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700 shadow-lg"
        >
          {error}
        </div>
      )}
    </>
  );
}
