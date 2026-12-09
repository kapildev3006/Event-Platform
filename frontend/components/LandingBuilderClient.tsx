"use client";

import { ChangeEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EventLandingView } from "@/components/EventLandingView";
import { SectionContentEditor } from "@/components/SectionContentEditor";
import { apiFetch } from "@/lib/api";
import {
  BRAND_COLOR_SWATCHES,
  createDefaultSection,
  FONT_OPTIONS,
  SECTION_LABELS,
  SECTION_TYPES,
} from "@/lib/landingSections";
import {
  EventDTO,
  LandingFont,
  LandingPageConfig,
  LandingSection,
  LandingSectionType,
  LandingTemplate,
} from "@/lib/types";

interface LandingBuilderClientProps {
  initialEvent: EventDTO;
}

export function LandingBuilderClient({
  initialEvent,
}: LandingBuilderClientProps) {
  const router = useRouter();

  const [banner, setBanner] = useState(initialEvent.banner || "");
  const [landingPage, setLandingPage] = useState<LandingPageConfig>(() => ({
    template: initialEvent.landingPage?.template || "classic",
    theme: {
      primaryColor:
        initialEvent.landingPage?.theme?.primaryColor || "#0d9488",
      font: initialEvent.landingPage?.theme?.font || "bricolage",
    },
    headline: initialEvent.landingPage?.headline || initialEvent.name,
    tagline:
      initialEvent.landingPage?.tagline ||
      initialEvent.description.slice(0, 140),
    highlights: initialEvent.landingPage?.highlights || [],
    sections: [...(initialEvent.landingPage?.sections || [])].sort(
      (a, b) => a.order - b.order
    ),
  }));

  const [editorTab, setEditorTab] = useState<"design" | "sections">("design");
  const [selectedSectionId, setSelectedSectionId] = useState<string>(
    () => initialEvent.landingPage?.sections?.[0]?.id || ""
  );
  const [viewMode, setViewMode] = useState<"split" | "preview">("split");
  const [deviceMode, setDeviceMode] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [newHighlight, setNewHighlight] = useState("");
  const [uploadingBanner, setUploadingBanner] = useState(false);

  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  function updateLanding(
    updater: (prev: LandingPageConfig) => LandingPageConfig
  ) {
    setLandingPage((prev) => updater(prev));
    setDirty(true);
    setSaveMessage("");
    setError("");
  }

  function handleAddHighlight() {
    const trimmed = newHighlight.trim();
    if (!trimmed) return;
    updateLanding((prev) => ({
      ...prev,
      highlights: [...(prev.highlights || []), trimmed],
    }));
    setNewHighlight("");
  }

  function handleAddSection(type: LandingSectionType) {
    const created = createDefaultSection(
      type,
      landingPage.sections.length,
      initialEvent
    );
    updateLanding((prev) => ({
      ...prev,
      sections: [...prev.sections, created],
    }));
    setSelectedSectionId(created.id);
    setEditorTab("sections");
  }

  function handleMoveSection(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= landingPage.sections.length) return;
    updateLanding((prev) => {
      const next = [...prev.sections];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return {
        ...prev,
        sections: next.map((sec, idx) => ({ ...sec, order: idx })),
      };
    });
  }

  function handleRemoveSection(id: string) {
    updateLanding((prev) => {
      const remaining = prev.sections
        .filter((sec) => sec.id !== id)
        .map((sec, idx) => ({ ...sec, order: idx }));
      if (selectedSectionId === id) {
        setSelectedSectionId(remaining[0]?.id || "");
      }
      return { ...prev, sections: remaining };
    });
  }

  function handleUpdateSectionContent(
    sectionId: string,
    nextContent: Record<string, unknown>
  ) {
    updateLanding((prev) => ({
      ...prev,
      sections: prev.sections.map((sec) =>
        sec.id === sectionId ? { ...sec, content: nextContent } : sec
      ),
    }));
  }

  async function handleBannerUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingBanner(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Banner upload failed.");
      }
      setBanner(data.url);
      setDirty(true);
      setSaveMessage("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not upload banner."
      );
    } finally {
      setUploadingBanner(false);
      e.target.value = "";
    }
  }

  async function handleSaveLanding() {
    setSaving(true);
    setError("");
    setSaveMessage("");

    try {
      const data = await apiFetch<{ event: EventDTO }>(
        `/api/events/${initialEvent._id}/landing`,
        {
          method: "PUT",
          body: JSON.stringify({
            banner,
            landingPage: {
              ...landingPage,
              sections: landingPage.sections.map((sec, idx) => ({
                ...sec,
                order: idx,
              })),
            },
          }),
        }
      );
      setLandingPage(data.event.landingPage);
      setBanner(data.event.banner || "");
      setDirty(false);
      setSaveMessage("Landing page saved.");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save landing page."
      );
    } finally {
      setSaving(false);
    }
  }

  const activeSection: LandingSection | undefined =
    landingPage.sections.find((sec) => sec.id === selectedSectionId) ||
    landingPage.sections[0];

  const previewEvent: EventDTO = {
    ...initialEvent,
    banner,
    landingPage,
  };

  return (
    <div className="space-y-5">
      {/* Top Studio Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#dbe4e8] bg-white p-4 shadow-2xs lg:flex-row lg:items-center">
        <div>
          <Link
            href={`/dashboard/events/${initialEvent._id}/edit`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0d9488] hover:underline"
          >
            ← Back to event details
          </Link>
          <div className="mt-0.5 flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold text-[#0f172a] sm:text-2xl">
              Landing Page Builder
            </h1>
            {dirty && (
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                Unsaved changes
              </span>
            )}
          </div>
          <p className="text-xs text-[#64748b]">{initialEvent.name}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Split vs Full Preview toggle */}
          <div className="inline-flex rounded-xl border border-[#dbe4e8] bg-[#f3f7f8] p-1">
            <button
              type="button"
              onClick={() => setViewMode("split")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === "split"
                  ? "bg-white text-[#0f172a] shadow-2xs"
                  : "text-[#64748b] hover:text-[#0f172a]"
              }`}
            >
              Editor &amp; Preview
            </button>
            <button
              type="button"
              onClick={() => setViewMode("preview")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === "preview"
                  ? "bg-white text-[#0f172a] shadow-2xs"
                  : "text-[#64748b] hover:text-[#0f172a]"
              }`}
            >
              Full preview
            </button>
          </div>

          {/* Desktop vs Mobile width toggle */}
          <div className="inline-flex rounded-xl border border-[#dbe4e8] bg-[#f3f7f8] p-1">
            <button
              type="button"
              onClick={() => setDeviceMode("desktop")}
              aria-label="Desktop preview width"
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                deviceMode === "desktop"
                  ? "bg-white text-[#0d9488] shadow-2xs"
                  : "text-[#64748b] hover:text-[#0f172a]"
              }`}
            >
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setDeviceMode("mobile")}
              aria-label="Mobile preview width"
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                deviceMode === "mobile"
                  ? "bg-white text-[#0d9488] shadow-2xs"
                  : "text-[#64748b] hover:text-[#0f172a]"
              }`}
            >
              Mobile
            </button>
          </div>

          <Link
            href={`/dashboard/events/${initialEvent._id}/form`}
            className="rounded-xl border border-[#dbe4e8] bg-white px-3.5 py-2 text-xs font-semibold text-[#0f172a] hover:bg-[#f3f7f8]"
          >
            Form builder
          </Link>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveLanding}
            className="rounded-xl bg-[#0d9488] px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0f766e] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          >
            {saving ? "Saving..." : "Save landing page"}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {saveMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          {saveMessage}
        </div>
      )}

      <div
        className={`grid items-start gap-6 ${
          viewMode === "split" ? "xl:grid-cols-12" : "grid-cols-1"
        }`}
      >
        {/* LEFT SIDE PANEL: Design & Sections Editor */}
        {viewMode === "split" && (
          <aside className="space-y-4 xl:col-span-5">
            {/* Editor tabs */}
            <div className="grid grid-cols-2 rounded-2xl border border-[#dbe4e8] bg-white p-1.5 shadow-2xs">
              <button
                type="button"
                onClick={() => setEditorTab("design")}
                className={`rounded-xl py-2 text-xs font-semibold transition-colors ${
                  editorTab === "design"
                    ? "bg-[#f0fdfa] text-[#0f766e]"
                    : "text-[#64748b] hover:text-[#0f172a]"
                }`}
              >
                Design &amp; Hero
              </button>
              <button
                type="button"
                onClick={() => setEditorTab("sections")}
                className={`rounded-xl py-2 text-xs font-semibold transition-colors ${
                  editorTab === "sections"
                    ? "bg-[#f0fdfa] text-[#0f766e]"
                    : "text-[#64748b] hover:text-[#0f172a]"
                }`}
              >
                Sections ({landingPage.sections.length})
              </button>
            </div>

            {editorTab === "design" ? (
              <div className="space-y-5 rounded-2xl border border-[#dbe4e8] bg-white p-5 shadow-2xs">
                {/* Template selector */}
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wide text-[#64748b]">
                    Layout template
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    {(
                      [
                        {
                          id: "classic",
                          name: "Classic Banner",
                          desc: "Full-bleed header + sidebar card",
                        },
                        {
                          id: "modern",
                          name: "Modern Split",
                          desc: "Split hero + centered bands",
                        },
                      ] as Array<{
                        id: LandingTemplate;
                        name: string;
                        desc: string;
                      }>
                    ).map((tpl) => {
                      const active = landingPage.template === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() =>
                            updateLanding((prev) => ({
                              ...prev,
                              template: tpl.id,
                            }))
                          }
                          className={`rounded-xl border p-3 text-left transition-all ${
                            active
                              ? "border-[#0d9488] bg-[#f0fdfa] ring-2 ring-[#0d9488]/10"
                              : "border-[#dbe4e8] bg-white hover:bg-[#f8fbfb]"
                          }`}
                        >
                          <p className="text-sm font-bold text-[#0f172a]">
                            {tpl.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#64748b]">
                            {tpl.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Brand color */}
                <div>
                  <label
                    htmlFor="brand-color-picker"
                    className="block text-xs font-bold uppercase tracking-wide text-[#64748b]"
                  >
                    Brand color
                  </label>
                  <div className="mt-2 flex flex-wrap items-center gap-2.5">
                    <input
                      id="brand-color-picker"
                      type="color"
                      value={landingPage.theme.primaryColor}
                      onChange={(e) =>
                        updateLanding((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            primaryColor: e.target.value,
                          },
                        }))
                      }
                      className="h-9 w-11 cursor-pointer rounded-lg border border-[#dbe4e8] bg-white p-0.5"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {BRAND_COLOR_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          aria-label={`Select color ${hex}`}
                          onClick={() =>
                            updateLanding((prev) => ({
                              ...prev,
                              theme: { ...prev.theme, primaryColor: hex },
                            }))
                          }
                          className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-105 ${
                            landingPage.theme.primaryColor.toLowerCase() === hex
                              ? "border-[#0f172a] scale-105"
                              : "border-white shadow-xs"
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-xs text-[#475569]">
                      {landingPage.theme.primaryColor}
                    </span>
                  </div>
                </div>

                {/* Font choice (3 options) */}
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wide text-[#64748b]">
                    Typography (3 options)
                  </span>
                  <div className="mt-2 grid gap-2">
                    {FONT_OPTIONS.map((font) => {
                      const active = landingPage.theme.font === font.value;
                      return (
                        <button
                          key={font.value}
                          type="button"
                          onClick={() =>
                            updateLanding((prev) => ({
                              ...prev,
                              theme: {
                                ...prev.theme,
                                font: font.value as LandingFont,
                              },
                            }))
                          }
                          className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                            active
                              ? "border-[#0d9488] bg-[#f0fdfa]"
                              : "border-[#dbe4e8] bg-white hover:bg-[#f8fbfb]"
                          }`}
                        >
                          <div>
                            <p
                              className="text-sm font-bold text-[#0f172a]"
                              style={{ fontFamily: font.cssFamily }}
                            >
                              {font.label}
                            </p>
                            <p className="text-[11px] text-[#64748b]">
                              {font.description}
                            </p>
                          </div>
                          {active && (
                            <span className="text-xs font-semibold text-[#0d9488]">
                              Active
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Headline & Tagline */}
                <div className="space-y-3 border-t border-[#edf2f4] pt-4">
                  <div>
                    <label
                      htmlFor="hero-headline"
                      className="block text-xs font-semibold text-[#0f172a]"
                    >
                      Page headline
                    </label>
                    <input
                      id="hero-headline"
                      type="text"
                      value={landingPage.headline || ""}
                      onChange={(e) =>
                        updateLanding((prev) => ({
                          ...prev,
                          headline: e.target.value,
                        }))
                      }
                      placeholder={initialEvent.name}
                      className="mt-1 w-full rounded-xl border border-[#dbe4e8] bg-white px-3 py-2 text-sm text-[#0f172a] focus:border-[#0d9488] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="hero-tagline"
                      className="block text-xs font-semibold text-[#0f172a]"
                    >
                      Tagline / subtitle
                    </label>
                    <textarea
                      id="hero-tagline"
                      rows={3}
                      value={landingPage.tagline || ""}
                      onChange={(e) =>
                        updateLanding((prev) => ({
                          ...prev,
                          tagline: e.target.value,
                        }))
                      }
                      placeholder="A short summary that invites attendees to register."
                      className="mt-1 w-full rounded-xl border border-[#dbe4e8] bg-white px-3 py-2 text-sm text-[#0f172a] focus:border-[#0d9488] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Banner upload */}
                <div className="border-t border-[#edf2f4] pt-4">
                  <span className="block text-xs font-semibold text-[#0f172a]">
                    Hero banner image
                  </span>
                  <div className="mt-2 rounded-xl border border-dashed border-[#cbd5e1] bg-[#f8fbfb] p-3">
                    {banner && (
                      <img
                        src={banner}
                        alt="Hero banner preview"
                        className="mb-3 h-28 w-full rounded-lg border border-[#dbe4e8] object-cover"
                      />
                    )}
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="cursor-pointer rounded-lg border border-[#dbe4e8] bg-white px-3 py-1.5 text-xs font-semibold text-[#0f172a] hover:bg-[#f0fdfa]">
                        {uploadingBanner
                          ? "Uploading..."
                          : banner
                            ? "Replace banner"
                            : "Upload banner"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          disabled={uploadingBanner}
                          onChange={handleBannerUpload}
                          className="sr-only"
                        />
                      </label>
                      {banner && (
                        <button
                          type="button"
                          onClick={() => {
                            setBanner("");
                            setDirty(true);
                          }}
                          className="text-xs font-semibold text-red-600 hover:underline"
                        >
                          Remove banner
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Highlights */}
                <div className="border-t border-[#edf2f4] pt-4">
                  <span className="block text-xs font-semibold text-[#0f172a]">
                    Event highlights
                  </span>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={newHighlight}
                      onChange={(e) => setNewHighlight(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddHighlight();
                        }
                      }}
                      placeholder="e.g. Hands-on workshops & certificates"
                      className="flex-1 rounded-xl border border-[#dbe4e8] bg-white px-3 py-1.5 text-sm text-[#0f172a] focus:border-[#0d9488] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddHighlight}
                      className="rounded-xl bg-[#0f172a] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1e293b]"
                    >
                      Add
                    </button>
                  </div>

                  {(landingPage.highlights || []).length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {(landingPage.highlights || []).map((hl, idx) => (
                        <span
                          key={`hl-chip-${idx}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#dbe4e8] bg-[#f8fbfb] px-3 py-1 text-xs font-medium text-[#0f172a]"
                        >
                          <span>{hl}</span>
                          <button
                            type="button"
                            aria-label={`Remove highlight ${hl}`}
                            onClick={() =>
                              updateLanding((prev) => ({
                                ...prev,
                                highlights: (prev.highlights || []).filter(
                                  (_, i) => i !== idx
                                ),
                              }))
                            }
                            className="font-bold text-[#64748b] hover:text-red-600"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Add section palette */}
                <div className="rounded-2xl border border-[#dbe4e8] bg-white p-4 shadow-2xs">
                  <span className="block text-xs font-bold uppercase tracking-wide text-[#64748b]">
                    Add section
                  </span>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {SECTION_TYPES.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => handleAddSection(type)}
                        className="rounded-lg border border-[#dbe4e8] bg-[#f8fbfb] px-2.5 py-1.5 text-xs font-semibold text-[#0f172a] transition-colors hover:border-[#0d9488] hover:bg-[#f0fdfa] hover:text-[#0f766e]"
                      >
                        + {SECTION_LABELS[type]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Ordered section list */}
                <div className="rounded-2xl border border-[#dbe4e8] bg-white p-4 shadow-2xs">
                  <span className="block text-xs font-bold uppercase tracking-wide text-[#64748b]">
                    Page sections ({landingPage.sections.length})
                  </span>

                  {landingPage.sections.length === 0 ? (
                    <p className="mt-3 text-xs text-[#64748b]">
                      No sections yet. Click a section type above to add it.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {landingPage.sections.map((section, idx) => {
                        const isSelected = activeSection?.id === section.id;
                        return (
                          <div
                            key={section.id}
                            className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 transition-colors ${
                              isSelected
                                ? "border-[#0d9488] bg-[#f0fdfa]"
                                : "border-[#edf2f4] bg-[#f8fbfb]"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedSectionId(section.id)}
                              className="min-w-0 flex-1 text-left"
                            >
                              <p className="truncate text-xs font-bold text-[#0f172a]">
                                {idx + 1}. {SECTION_LABELS[section.type]}
                              </p>
                              <p className="truncate text-[11px] text-[#64748b]">
                                {typeof section.content?.title === "string"
                                  ? section.content.title
                                  : SECTION_LABELS[section.type]}
                              </p>
                            </button>

                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveSection(idx, -1)}
                                aria-label="Move section up"
                                className="rounded-md border border-[#dbe4e8] bg-white px-2 py-1 text-[11px] font-semibold text-[#0f172a] disabled:opacity-40"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                disabled={
                                  idx === landingPage.sections.length - 1
                                }
                                onClick={() => handleMoveSection(idx, 1)}
                                aria-label="Move section down"
                                className="rounded-md border border-[#dbe4e8] bg-white px-2 py-1 text-[11px] font-semibold text-[#0f172a] disabled:opacity-40"
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveSection(section.id)}
                                aria-label="Remove section"
                                className="rounded-md border border-red-200 bg-white px-2 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50"
                              >
                                ×
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Selected section side-panel editor */}
                {activeSection && (
                  <SectionContentEditor
                    section={activeSection}
                    onChange={(nextContent) =>
                      handleUpdateSectionContent(activeSection.id, nextContent)
                    }
                  />
                )}
              </div>
            )}
          </aside>
        )}

        {/* RIGHT / FULL PREVIEW CANVAS */}
        <section
          className={viewMode === "split" ? "xl:col-span-7" : "w-full"}
          aria-label="Landing page live preview"
        >
          <div className="overflow-hidden rounded-2xl border border-[#dbe4e8] bg-[#e9eff1] shadow-sm">
            {/* Browser frame chrome */}
            <div className="flex items-center justify-between border-b border-[#dbe4e8] bg-white px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              </div>
              <span className="rounded-md bg-[#f3f7f8] px-3 py-0.5 font-mono text-[11px] text-[#475569]">
                /event/{initialEvent.slug} ·{" "}
                {deviceMode === "mobile" ? "Mobile (390px)" : "Desktop"}
              </span>
              <span className="text-[11px] font-semibold text-[#0d9488]">
                Live preview
              </span>
            </div>

            <div className="max-h-[80vh] overflow-y-auto p-3 sm:p-5">
              <div
                className={`mx-auto overflow-hidden rounded-2xl border border-[#dbe4e8] bg-white shadow-md transition-all ${
                  deviceMode === "mobile" ? "max-w-[390px]" : "w-full"
                }`}
              >
                <EventLandingView
                  event={previewEvent}
                  viewportMode={deviceMode}
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
