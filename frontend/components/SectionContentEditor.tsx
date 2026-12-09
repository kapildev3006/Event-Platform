"use client";

import { ChangeEvent, useState } from "react";
import {
  FaqItem,
  ScheduleItem,
  SECTION_LABELS,
  SpeakerItem,
  SponsorItem,
} from "@/lib/landingSections";
import { LandingSection } from "@/lib/types";

interface SectionContentEditorProps {
  section: LandingSection;
  onChange: (nextContent: Record<string, unknown>) => void;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export function SectionContentEditor({
  section,
  onChange,
}: SectionContentEditorProps) {
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState("");

  const c = section.content || {};

  function updateField(key: string, value: unknown) {
    onChange({ ...c, [key]: value });
  }

  async function uploadAsset(
    uploadKey: string,
    e: ChangeEvent<HTMLInputElement>,
    onUploaded: (url: string) => void
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError("");
    setUploadingKey(uploadKey);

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
        throw new Error(data.error || "Image upload failed.");
      }
      onUploaded(data.url);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Could not upload image."
      );
    } finally {
      setUploadingKey(null);
      e.target.value = "";
    }
  }

  const inputClass =
    "mt-1 w-full rounded-xl border border-[#dbe4e8] bg-white px-3 py-2 text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#0d9488] focus:outline-none";

  return (
    <div className="space-y-4 rounded-2xl border border-[#dbe4e8] bg-white p-4 shadow-2xs">
      <div className="border-b border-[#edf2f4] pb-2.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#0d9488]">
          Editing section
        </p>
        <h3 className="text-base font-bold text-[#0f172a]">
          {SECTION_LABELS[section.type]}
        </h3>
      </div>

      {uploadError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {uploadError}
        </p>
      )}

      <div>
        <label
          htmlFor={`sec-title-${section.id}`}
          className="block text-xs font-semibold text-[#0f172a]"
        >
          Section heading
        </label>
        <input
          id={`sec-title-${section.id}`}
          type="text"
          value={asString(c.title)}
          onChange={(e) => updateField("title", e.target.value)}
          className={inputClass}
        />
      </div>

      {section.type === "about" && (
        <>
          <div>
            <label
              htmlFor={`sec-body-${section.id}`}
              className="block text-xs font-semibold text-[#0f172a]"
            >
              Event overview text
            </label>
            <textarea
              id={`sec-body-${section.id}`}
              rows={5}
              value={asString(c.body)}
              onChange={(e) => updateField("body", e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#0f172a]">
              Section image (optional)
            </span>
            <div className="mt-1.5 flex items-center gap-3">
              {asString(c.imageUrl) && (
                <img
                  src={asString(c.imageUrl)}
                  alt="About section"
                  className="h-14 w-20 rounded-lg border border-[#dbe4e8] object-cover"
                />
              )}
              <label className="cursor-pointer rounded-lg border border-[#dbe4e8] bg-[#f8fbfb] px-3 py-1.5 text-xs font-semibold text-[#0f172a] hover:bg-[#f0fdfa]">
                {uploadingKey === "about-img"
                  ? "Uploading..."
                  : asString(c.imageUrl)
                    ? "Replace image"
                    : "Upload image"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) =>
                    uploadAsset("about-img", e, (url) =>
                      updateField("imageUrl", url)
                    )
                  }
                  className="sr-only"
                />
              </label>
              {asString(c.imageUrl) && (
                <button
                  type="button"
                  onClick={() => updateField("imageUrl", "")}
                  className="text-xs font-medium text-red-600 hover:underline"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {section.type === "schedule" && (() => {
        const items = asArray<ScheduleItem>(c.items);
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#0f172a]">
                Schedule slots ({items.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  updateField("items", [
                    ...items,
                    {
                      time: "14:00",
                      title: "New session",
                      speaker: "",
                      description: "",
                    },
                  ])
                }
                className="text-xs font-semibold text-[#0d9488] hover:underline"
              >
                + Add slot
              </button>
            </div>

            {items.map((item, idx) => (
              <div
                key={`sched-edit-${idx}`}
                className="space-y-2.5 rounded-xl border border-[#edf2f4] bg-[#f8fbfb] p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#64748b]">
                    Slot {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        "items",
                        items.filter((_, i) => i !== idx)
                      )
                    }
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>

                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    value={item.time}
                    placeholder="10:00 AM"
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = { ...item, time: e.target.value };
                      updateField("items", next);
                    }}
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={item.title}
                    placeholder="Session title"
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = { ...item, title: e.target.value };
                      updateField("items", next);
                    }}
                    className={`${inputClass} sm:col-span-2`}
                  />
                </div>
                <input
                  type="text"
                  value={item.speaker}
                  placeholder="Speaker name (optional)"
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, speaker: e.target.value };
                    updateField("items", next);
                  }}
                  className={inputClass}
                />
                <textarea
                  rows={2}
                  value={item.description}
                  placeholder="Short description (optional)"
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, description: e.target.value };
                    updateField("items", next);
                  }}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        );
      })()}

      {section.type === "speakers" && (() => {
        const items = asArray<SpeakerItem>(c.items);
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#0f172a]">
                Speakers ({items.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  updateField("items", [
                    ...items,
                    {
                      name: "New speaker",
                      role: "",
                      organization: "",
                      bio: "",
                      photoUrl: "",
                    },
                  ])
                }
                className="text-xs font-semibold text-[#0d9488] hover:underline"
              >
                + Add speaker
              </button>
            </div>

            {items.map((speaker, idx) => (
              <div
                key={`spk-edit-${idx}`}
                className="space-y-2.5 rounded-xl border border-[#edf2f4] bg-[#f8fbfb] p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#64748b]">
                    Speaker {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        "items",
                        items.filter((_, i) => i !== idx)
                      )
                    }
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>

                <input
                  type="text"
                  value={speaker.name}
                  placeholder="Full name"
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...speaker, name: e.target.value };
                    updateField("items", next);
                  }}
                  className={inputClass}
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={speaker.role}
                    placeholder="Role / title"
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = { ...speaker, role: e.target.value };
                      updateField("items", next);
                    }}
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={speaker.organization}
                    placeholder="Organization"
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = { ...speaker, organization: e.target.value };
                      updateField("items", next);
                    }}
                    className={inputClass}
                  />
                </div>
                <textarea
                  rows={2}
                  value={speaker.bio}
                  placeholder="Short bio"
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...speaker, bio: e.target.value };
                    updateField("items", next);
                  }}
                  className={inputClass}
                />

                <div className="flex items-center gap-3 pt-1">
                  {speaker.photoUrl && (
                    <img
                      src={speaker.photoUrl}
                      alt={speaker.name}
                      className="h-9 w-9 rounded-full border border-[#dbe4e8] object-cover"
                    />
                  )}
                  <label className="cursor-pointer rounded-lg border border-[#dbe4e8] bg-white px-2.5 py-1 text-xs font-semibold text-[#0f172a] hover:bg-[#f0fdfa]">
                    {uploadingKey === `spk-${idx}`
                      ? "Uploading..."
                      : speaker.photoUrl
                        ? "Change photo"
                        : "Upload photo"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={(e) =>
                        uploadAsset(`spk-${idx}`, e, (url) => {
                          const next = [...items];
                          next[idx] = { ...speaker, photoUrl: url };
                          updateField("items", next);
                        })
                      }
                      className="sr-only"
                    />
                  </label>
                  {speaker.photoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...items];
                        next[idx] = { ...speaker, photoUrl: "" };
                        updateField("items", next);
                      }}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Remove photo
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        );
      })()}

      {section.type === "sponsors" && (() => {
        const items = asArray<SponsorItem>(c.items);
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#0f172a]">
                Sponsors ({items.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  updateField("items", [
                    ...items,
                    { name: "New partner", tier: "Community Partner", logoUrl: "", website: "" },
                  ])
                }
                className="text-xs font-semibold text-[#0d9488] hover:underline"
              >
                + Add sponsor
              </button>
            </div>

            {items.map((sponsor, idx) => (
              <div
                key={`spn-edit-${idx}`}
                className="space-y-2.5 rounded-xl border border-[#edf2f4] bg-[#f8fbfb] p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#64748b]">
                    Sponsor {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        "items",
                        items.filter((_, i) => i !== idx)
                      )
                    }
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={sponsor.name}
                    placeholder="Sponsor name"
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = { ...sponsor, name: e.target.value };
                      updateField("items", next);
                    }}
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={sponsor.tier}
                    placeholder="Tier (e.g. Gold Partner)"
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = { ...sponsor, tier: e.target.value };
                      updateField("items", next);
                    }}
                    className={inputClass}
                  />
                </div>

                <div className="flex items-center gap-3 pt-1">
                  {sponsor.logoUrl && (
                    <img
                      src={sponsor.logoUrl}
                      alt={sponsor.name}
                      className="h-8 max-w-[90px] rounded border border-[#dbe4e8] bg-white object-contain p-1"
                    />
                  )}
                  <label className="cursor-pointer rounded-lg border border-[#dbe4e8] bg-white px-2.5 py-1 text-xs font-semibold text-[#0f172a] hover:bg-[#f0fdfa]">
                    {uploadingKey === `spn-${idx}`
                      ? "Uploading..."
                      : sponsor.logoUrl
                        ? "Change logo"
                        : "Upload logo"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={(e) =>
                        uploadAsset(`spn-${idx}`, e, (url) => {
                          const next = [...items];
                          next[idx] = { ...sponsor, logoUrl: url };
                          updateField("items", next);
                        })
                      }
                      className="sr-only"
                    />
                  </label>
                  {sponsor.logoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...items];
                        next[idx] = { ...sponsor, logoUrl: "" };
                        updateField("items", next);
                      }}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Remove logo
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        );
      })()}

      {section.type === "venue" && (
        <>
          <div>
            <label
              htmlFor={`sec-addr-${section.id}`}
              className="block text-xs font-semibold text-[#0f172a]"
            >
              Venue address / platform
            </label>
            <input
              id={`sec-addr-${section.id}`}
              type="text"
              value={asString(c.address)}
              onChange={(e) => updateField("address", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor={`sec-inst-${section.id}`}
              className="block text-xs font-semibold text-[#0f172a]"
            >
              Arrival or joining instructions
            </label>
            <textarea
              id={`sec-inst-${section.id}`}
              rows={3}
              value={asString(c.instructions)}
              onChange={(e) => updateField("instructions", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor={`sec-map-${section.id}`}
              className="block text-xs font-semibold text-[#0f172a]"
            >
              Map or link URL (optional)
            </label>
            <input
              id={`sec-map-${section.id}`}
              type="url"
              value={asString(c.mapUrl)}
              placeholder="https://maps.google.com/..."
              onChange={(e) => updateField("mapUrl", e.target.value)}
              className={inputClass}
            />
          </div>
        </>
      )}

      {section.type === "faqs" && (() => {
        const items = asArray<FaqItem>(c.items);
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#0f172a]">
                Questions ({items.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  updateField("items", [
                    ...items,
                    { question: "New question?", answer: "" },
                  ])
                }
                className="text-xs font-semibold text-[#0d9488] hover:underline"
              >
                + Add FAQ
              </button>
            </div>

            {items.map((faq, idx) => (
              <div
                key={`faq-edit-${idx}`}
                className="space-y-2 rounded-xl border border-[#edf2f4] bg-[#f8fbfb] p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#64748b]">
                    FAQ {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        "items",
                        items.filter((_, i) => i !== idx)
                      )
                    }
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>

                <input
                  type="text"
                  value={faq.question}
                  placeholder="Question"
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...faq, question: e.target.value };
                    updateField("items", next);
                  }}
                  className={inputClass}
                />
                <textarea
                  rows={2}
                  value={faq.answer}
                  placeholder="Answer"
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...faq, answer: e.target.value };
                    updateField("items", next);
                  }}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        );
      })()}

      {section.type === "contact" && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`sec-email-${section.id}`}
                className="block text-xs font-semibold text-[#0f172a]"
              >
                Contact email
              </label>
              <input
                id={`sec-email-${section.id}`}
                type="email"
                value={asString(c.email)}
                onChange={(e) => updateField("email", e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor={`sec-phone-${section.id}`}
                className="block text-xs font-semibold text-[#0f172a]"
              >
                Contact phone
              </label>
              <input
                id={`sec-phone-${section.id}`}
                type="tel"
                value={asString(c.phone)}
                onChange={(e) => updateField("phone", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label
              htmlFor={`sec-note-${section.id}`}
              className="block text-xs font-semibold text-[#0f172a]"
            >
              Support note
            </label>
            <textarea
              id={`sec-note-${section.id}`}
              rows={2}
              value={asString(c.note)}
              onChange={(e) => updateField("note", e.target.value)}
              className={inputClass}
            />
          </div>
        </>
      )}
    </div>
  );
}
