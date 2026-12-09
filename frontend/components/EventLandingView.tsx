import React, { ReactNode } from "react";
import {
  FaqItem,
  getFontFamily,
  ScheduleItem,
  SpeakerItem,
  SponsorItem,
} from "@/lib/landingSections";
import { EventDTO, LandingSection } from "@/lib/types";

interface EventLandingViewProps {
  event: EventDTO;
  registrationSlot?: ReactNode;
  viewportMode?: "desktop" | "mobile";
}

function formatEventDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Date TBD";
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function SectionRenderer({
  section,
  primaryColor,
  isMobile,
}: {
  section: LandingSection;
  primaryColor: string;
  isMobile: boolean;
}) {
  const c = section.content || {};

  switch (section.type) {
    case "about": {
      const title = asString(c.title, "About the event");
      const body = asString(c.body);
      const imageUrl = asString(c.imageUrl);
      return (
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-2xs">
          <p
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: primaryColor }}
          >
            Overview
          </p>
          <h2 className="mt-1.5 text-2xl font-bold text-[#0f172a]">{title}</h2>
          <div className="mt-4 space-y-3 whitespace-pre-line text-sm leading-relaxed text-[#475569]">
            {body || "Event details will appear here."}
          </div>
          {imageUrl && (
            <img
              src={imageUrl}
              alt={title}
              className="mt-5 max-h-72 w-full rounded-xl border border-[#e2e8f0] object-cover"
            />
          )}
        </section>
      );
    }

    case "schedule": {
      const title = asString(c.title, "Event schedule");
      const items = asArray<ScheduleItem>(c.items);
      return (
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-2xs">
          <p
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: primaryColor }}
          >
            Agenda
          </p>
          <h2 className="mt-1.5 text-2xl font-bold text-[#0f172a]">{title}</h2>

          {items.length === 0 ? (
            <p className="mt-3 text-sm text-[#64748b]">
              Schedule items will be announced soon.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {items.map((item, idx) => (
                <div
                  key={`${section.id}-sched-${idx}`}
                  className="relative flex gap-4 rounded-xl border border-[#edf2f7] bg-[#f8fafc] p-4"
                >
                  <div className="shrink-0">
                    <span
                      className="inline-block rounded-lg px-2.5 py-1 text-xs font-bold text-white"
                      style={{ backgroundColor: primaryColor }}
                    >
                      {item.time || "TBD"}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#0f172a]">
                      {item.title || "Session"}
                    </h3>
                    {item.speaker && (
                      <p className="mt-0.5 text-xs font-medium text-[#475569]">
                        {item.speaker}
                      </p>
                    )}
                    {item.description && (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#64748b]">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      );
    }

    case "speakers": {
      const title = asString(c.title, "Speakers & guests");
      const items = asArray<SpeakerItem>(c.items);
      return (
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-2xs">
          <p
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: primaryColor }}
          >
            Speakers
          </p>
          <h2 className="mt-1.5 text-2xl font-bold text-[#0f172a]">{title}</h2>

          {items.length === 0 ? (
            <p className="mt-3 text-sm text-[#64748b]">
              Speaker lineup coming soon.
            </p>
          ) : (
            <div
              className={`mt-5 grid gap-4 ${
                isMobile ? "grid-cols-1" : "sm:grid-cols-2"
              }`}
            >
              {items.map((speaker, idx) => (
                <div
                  key={`${section.id}-spk-${idx}`}
                  className="flex items-start gap-3.5 rounded-xl border border-[#edf2f7] bg-[#f8fafc] p-4"
                >
                  {speaker.photoUrl ? (
                    <img
                      src={speaker.photoUrl}
                      alt={speaker.name}
                      className="h-12 w-12 shrink-0 rounded-full border border-[#e2e8f0] object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                      style={{ backgroundColor: primaryColor }}
                    >
                      {(speaker.name || "SP").slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#0f172a]">
                      {speaker.name || "Guest speaker"}
                    </h3>
                    {(speaker.role || speaker.organization) && (
                      <p className="mt-0.5 text-xs font-medium text-[#475569]">
                        {[speaker.role, speaker.organization]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                    {speaker.bio && (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#64748b]">
                        {speaker.bio}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      );
    }

    case "sponsors": {
      const title = asString(c.title, "Sponsors");
      const items = asArray<SponsorItem>(c.items);
      return (
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-2xs">
          <p
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: primaryColor }}
          >
            Partners
          </p>
          <h2 className="mt-1.5 text-2xl font-bold text-[#0f172a]">{title}</h2>

          {items.length === 0 ? (
            <p className="mt-3 text-sm text-[#64748b]">
              Sponsor partners will be listed here.
            </p>
          ) : (
            <div
              className={`mt-5 grid gap-4 ${
                isMobile ? "grid-cols-1" : "sm:grid-cols-2 md:grid-cols-3"
              }`}
            >
              {items.map((sponsor, idx) => (
                <div
                  key={`${section.id}-spn-${idx}`}
                  className="flex flex-col items-center justify-center rounded-xl border border-[#edf2f7] bg-[#f8fafc] p-4 text-center"
                >
                  {sponsor.logoUrl ? (
                    <img
                      src={sponsor.logoUrl}
                      alt={sponsor.name}
                      className="h-12 max-w-[140px] object-contain"
                    />
                  ) : (
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold text-white"
                      style={{ backgroundColor: primaryColor }}
                    >
                      {(sponsor.name || "SP").slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <p className="mt-2.5 text-sm font-bold text-[#0f172a]">
                    {sponsor.name || "Partner"}
                  </p>
                  {sponsor.tier && (
                    <span
                      className="mt-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: `${primaryColor}18`,
                        color: primaryColor,
                      }}
                    >
                      {sponsor.tier}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      );
    }

    case "venue": {
      const title = asString(c.title, "Venue details");
      const address = asString(c.address);
      const instructions = asString(c.instructions);
      const mapUrl = asString(c.mapUrl);
      return (
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-2xs">
          <p
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: primaryColor }}
          >
            Location
          </p>
          <h2 className="mt-1.5 text-2xl font-bold text-[#0f172a]">{title}</h2>
          <p className="mt-3 text-sm font-semibold text-[#0f172a]">
            {address || "Location details coming soon."}
          </p>
          {instructions && (
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              {instructions}
            </p>
          )}
          {mapUrl && (
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white"
              style={{ backgroundColor: primaryColor }}
            >
              Open location link →
            </a>
          )}
        </section>
      );
    }

    case "faqs": {
      const title = asString(c.title, "FAQs");
      const items = asArray<FaqItem>(c.items);
      return (
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-2xs">
          <p
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: primaryColor }}
          >
            Questions
          </p>
          <h2 className="mt-1.5 text-2xl font-bold text-[#0f172a]">{title}</h2>

          {items.length === 0 ? (
            <p className="mt-3 text-sm text-[#64748b]">No FAQs added yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#edf2f7]">
              {items.map((faq, idx) => (
                <details
                  key={`${section.id}-faq-${idx}`}
                  open={idx === 0}
                  className="group py-3.5"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-[#0f172a]">
                    <span>{faq.question || "Question"}</span>
                    <span
                      className="text-base font-bold transition-transform group-open:rotate-45"
                      style={{ color: primaryColor }}
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {faq.answer || ""}
                  </p>
                </details>
              ))}
            </div>
          )}
        </section>
      );
    }

    case "contact": {
      const title = asString(c.title, "Contact organizers");
      const email = asString(c.email);
      const phone = asString(c.phone);
      const note = asString(c.note);
      return (
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-2xs">
          <p
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: primaryColor }}
          >
            Support
          </p>
          <h2 className="mt-1.5 text-2xl font-bold text-[#0f172a]">{title}</h2>
          {note && (
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              {note}
            </p>
          )}
          <div
            className={`mt-4 grid gap-3 ${
              isMobile ? "grid-cols-1" : "sm:grid-cols-2"
            }`}
          >
            {email && (
              <div className="rounded-xl border border-[#edf2f7] bg-[#f8fafc] p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748b]">
                  Email
                </p>
                <p className="mt-1 break-all text-sm font-semibold text-[#0f172a]">
                  {email}
                </p>
              </div>
            )}
            {phone && (
              <div className="rounded-xl border border-[#edf2f7] bg-[#f8fafc] p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748b]">
                  Phone
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0f172a]">
                  {phone}
                </p>
              </div>
            )}
          </div>
        </section>
      );
    }
  }
}

function DefaultTicketPreviewCard({
  event,
  primaryColor,
}: {
  event: EventDTO;
  primaryColor: string;
}) {
  const remainingTotal = Math.max(
    0,
    event.maxRegistrations - event.totalRegistered
  );

  return (
    <div className="rounded-2xl border border-[#dbe4e8] bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span
          className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
          style={{
            backgroundColor: `${primaryColor}18`,
            color: primaryColor,
          }}
        >
          Free registration
        </span>
        <span className="text-xs font-semibold text-[#475569]">
          {remainingTotal} seats left
        </span>
      </div>

      <h3 className="mt-3 text-lg font-bold text-[#0f172a]">
        Reserve your spot
      </h3>
      <p className="mt-1 text-xs text-[#64748b]">
        Select a ticket category and fill out the registration form ({event.formFields.length}{" "}
        fields configured).
      </p>

      <div className="mt-4 space-y-2">
        {event.ticketCategories.map((cat) => {
          const left = Math.max(0, cat.quantity - cat.sold);
          return (
            <div
              key={cat.id}
              className="flex items-center justify-between rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-2.5 text-xs"
            >
              <span className="font-semibold text-[#0f172a]">{cat.name}</span>
              <span className="text-[#64748b]">{left} left</span>
            </div>
          );
        })}
      </div>

      <div
        className="mt-5 rounded-xl px-4 py-2.5 text-center text-sm font-semibold text-white"
        style={{ backgroundColor: primaryColor }}
      >
        Complete registration
      </div>
    </div>
  );
}

export function EventLandingView({
  event,
  registrationSlot,
  viewportMode = "desktop",
}: EventLandingViewProps) {
  const landing = event.landingPage || {
    template: "classic",
    theme: { primaryColor: "#0d9488", font: "bricolage" },
    headline: event.name,
    tagline: event.description,
    highlights: [],
    sections: [],
  };

  const primaryColor = landing.theme?.primaryColor || "#0d9488";
  const fontFamily = getFontFamily(landing.theme?.font);
  const headline = landing.headline?.trim() || event.name;
  const tagline = landing.tagline?.trim() || event.description;
  const highlights = (landing.highlights || []).filter((h) => h.trim().length > 0);
  const sections = [...(landing.sections || [])].sort(
    (a, b) => a.order - b.order
  );

  const isMobile = viewportMode === "mobile";
  const template = landing.template || "classic";
  const remainingSeats = Math.max(
    0,
    event.maxRegistrations - event.totalRegistered
  );

  const regBox = registrationSlot || (
    <DefaultTicketPreviewCard event={event} primaryColor={primaryColor} />
  );

  if (template === "modern") {
    return (
      <div
        className="min-h-full bg-[#f8fafc] text-[#0f172a]"
        style={{ fontFamily }}
      >
        {/* Modern split hero */}
        <header className="border-b border-[#e2e8f0] bg-white">
          <div
            className={`mx-auto max-w-6xl px-5 py-10 ${
              isMobile ? "" : "sm:px-8 sm:py-14"
            }`}
          >
            <div
              className={`grid items-center gap-8 ${
                isMobile ? "grid-cols-1" : "lg:grid-cols-12"
              }`}
            >
              <div className={isMobile ? "" : "lg:col-span-7"}>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className="rounded-full px-3 py-1 text-xs font-bold"
                    style={{
                      backgroundColor: `${primaryColor}18`,
                      color: primaryColor,
                    }}
                  >
                    {event.category}
                  </span>
                  <span className="text-xs font-medium text-[#64748b]">
                    Hosted by {event.organizer}
                  </span>
                </div>

                <h1
                  className={`mt-4 font-bold leading-[1.08] tracking-tight text-[#0f172a] ${
                    isMobile ? "text-3xl" : "text-3xl sm:text-5xl"
                  }`}
                >
                  {headline}
                </h1>

                {tagline && (
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-[#475569]">
                    {tagline}
                  </p>
                )}

                {highlights.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {highlights.map((item, idx) => (
                      <li
                        key={`hl-${idx}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#e2e8f0] bg-[#f8fafc] px-3 py-1 text-xs font-medium text-[#0f172a]"
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: primaryColor }}
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}

                <div
                  className={`mt-6 grid gap-3 ${
                    isMobile ? "grid-cols-1" : "sm:grid-cols-3"
                  }`}
                >
                  <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3">
                    <p className="text-[11px] font-semibold uppercase text-[#64748b]">
                      Date
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-[#0f172a]">
                      {formatEventDate(event.date)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3">
                    <p className="text-[11px] font-semibold uppercase text-[#64748b]">
                      Time
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-[#0f172a]">
                      {event.startTime} – {event.endTime}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3">
                    <p className="text-[11px] font-semibold uppercase text-[#64748b]">
                      Format
                    </p>
                    <p className="mt-0.5 truncate text-xs font-bold text-[#0f172a]">
                      {event.mode === "online"
                        ? "Online"
                        : event.venue || "In-person"}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href="#register-section"
                    className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-sm"
                    style={{ backgroundColor: primaryColor }}
                  >
                    Register now →
                  </a>
                  <span className="text-xs font-medium text-[#64748b]">
                    {remainingSeats} of {event.maxRegistrations} seats remaining
                  </span>
                </div>
              </div>

              {/* Right framed visual */}
              <div className={isMobile ? "" : "lg:col-span-5"}>
                <div className="overflow-hidden rounded-3xl border border-[#e2e8f0] bg-white p-2.5 shadow-lg">
                  <div
                    className="relative h-56 w-full overflow-hidden rounded-2xl"
                    style={{
                      background: `linear-gradient(135deg, #0f172a 0%, ${primaryColor} 100%)`,
                    }}
                  >
                    {event.banner && (
                      <img
                        src={event.banner}
                        alt={headline}
                        className="h-full w-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/70 via-transparent to-transparent" />
                    {event.logo && (
                      <img
                        src={event.logo}
                        alt={`${event.name} logo`}
                        className="absolute bottom-3 left-3 h-12 w-12 rounded-xl border-2 border-white bg-white object-cover shadow-md"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Sections + registration */}
        <main
          className={`mx-auto max-w-5xl space-y-6 px-5 py-10 ${
            isMobile ? "" : "sm:px-8"
          }`}
        >
          {sections.map((section) => (
            <SectionRenderer
              key={section.id}
              section={section}
              primaryColor={primaryColor}
              isMobile={isMobile}
            />
          ))}

          <div id="register-section" className="pt-2">
            {regBox}
          </div>
        </main>
      </div>
    );
  }

  // CLASSIC TEMPLATE: Full-bleed banner header + 2-column body with sticky registration column
  return (
    <div
      className="min-h-full bg-[#f4f6f8] text-[#0f172a]"
      style={{ fontFamily }}
    >
      {/* Classic Hero Banner */}
      <header
        className="relative overflow-hidden text-white"
        style={{
          background: `linear-gradient(135deg, #0f172a 0%, ${primaryColor} 100%)`,
        }}
      >
        {event.banner && (
          <img
            src={event.banner}
            alt={headline}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/90 via-[#0f172a]/65 to-[#0f172a]/45" />

        <div
          className={`relative mx-auto max-w-6xl px-5 py-12 ${
            isMobile ? "" : "sm:px-8 sm:py-16"
          }`}
        >
          <div className="flex flex-wrap items-center gap-3">
            {event.logo && (
              <img
                src={event.logo}
                alt={`${event.name} logo`}
                className="h-12 w-12 rounded-xl border border-white/25 bg-white object-cover"
              />
            )}
            <span
              className="rounded-full px-3 py-1 text-xs font-semibold text-white"
              style={{ backgroundColor: primaryColor }}
            >
              {event.category}
            </span>
            <span className="text-xs font-medium text-slate-200">
              Organized by {event.organizer}
            </span>
          </div>

          <h1
            className={`mt-5 max-w-3xl font-bold leading-tight tracking-tight text-white ${
              isMobile ? "text-3xl" : "text-3xl sm:text-5xl"
            }`}
          >
            {headline}
          </h1>

          {tagline && (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200">
              {tagline}
            </p>
          )}

          {highlights.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {highlights.map((item, idx) => (
                <span
                  key={`hl-${idx}`}
                  className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-xs"
                >
                  ✓ {item}
                </span>
              ))}
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-200">
            <span>{formatEventDate(event.date)}</span>
            <span>
              {event.startTime} – {event.endTime}
            </span>
            <span>
              {event.mode === "online"
                ? "Online Event"
                : event.venue || "Offline Event"}
            </span>
            <span>{remainingSeats} seats remaining</span>
          </div>
        </div>
      </header>

      {/* Main 2-column content */}
      <main
        className={`mx-auto max-w-6xl px-5 py-10 ${
          isMobile ? "" : "sm:px-8"
        }`}
      >
        <div
          className={`grid items-start gap-8 ${
            isMobile ? "grid-cols-1" : "lg:grid-cols-12"
          }`}
        >
          <div className={`space-y-6 ${isMobile ? "" : "lg:col-span-7"}`}>
            {sections.length > 0 ? (
              sections.map((section) => (
                <SectionRenderer
                  key={section.id}
                  section={section}
                  primaryColor={primaryColor}
                  isMobile={isMobile}
                />
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white p-8 text-center text-sm text-[#64748b]">
                Add sections like About, Schedule, Speakers, and FAQs from the
                Landing Page Builder.
              </div>
            )}
          </div>

          <aside
            id="register-section"
            className={isMobile ? "" : "lg:sticky lg:top-6 lg:col-span-5"}
          >
            {regBox}
          </aside>
        </div>
      </main>
    </div>
  );
}
