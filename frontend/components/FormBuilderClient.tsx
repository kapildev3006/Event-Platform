"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DynamicFormRenderer } from "@/components/DynamicFormRenderer";
import { apiFetch } from "@/lib/api";
import { AnswerValue, EventDTO, FormField, FormFieldType } from "@/lib/types";
import {
  updateFormFieldsSchema,
  validateDynamicFormAnswers,
} from "@/lib/validators";

interface FormBuilderClientProps {
  initialEvent: EventDTO;
}

const FIELD_TYPES: Array<{ value: FormFieldType; label: string }> = [
  { value: "short_text", label: "Short text" },
  { value: "long_text", label: "Long text" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "number", label: "Number" },
  { value: "dropdown", label: "Dropdown" },
  { value: "radio", label: "Radio" },
  { value: "checkbox", label: "Checkbox" },
  { value: "date", label: "Date" },
];

const QUICK_PRESETS: Array<{
  label: string;
  type: FormFieldType;
  required: boolean;
  options?: string[];
  validation?: FormField["validation"];
}> = [
  { label: "College / University", type: "short_text", required: true },
  { label: "Course / Branch", type: "short_text", required: false },
  {
    label: "Year of study",
    type: "dropdown",
    required: false,
    options: ["1st Year", "2nd Year", "3rd Year", "4th Year", "Postgraduate"],
  },
  { label: "Company", type: "short_text", required: false },
  { label: "Designation", type: "short_text", required: false },
  {
    label: "Age",
    type: "number",
    required: false,
    validation: { min: 14, max: 99 },
  },
  {
    label: "Gender",
    type: "radio",
    required: false,
    options: ["Female", "Male", "Non-binary", "Prefer not to say"],
  },
  {
    label: "Interests",
    type: "checkbox",
    required: false,
    options: ["AI & ML", "Web & Cloud", "Design Systems", "Product"],
  },
];

function isChoiceType(type: FormFieldType): boolean {
  return type === "dropdown" || type === "radio" || type === "checkbox";
}

function createFieldId(label: string): string {
  const base = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 20);
  const rand = Math.random().toString(36).slice(2, 6);
  return `${base || "field"}_${rand}`;
}

export function FormBuilderClient({ initialEvent }: FormBuilderClientProps) {
  const router = useRouter();

  const [fields, setFields] = useState<FormField[]>(() =>
    [...(initialEvent.formFields || [])].sort((a, b) => a.order - b.order)
  );
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [mobileView, setMobileView] = useState<"editor" | "preview">("editor");

  // Live preview state
  const [selectedTicketId, setSelectedTicketId] = useState(
    initialEvent.ticketCategories[0]?.id || ""
  );
  const [previewAnswers, setPreviewAnswers] = useState<
    Record<string, AnswerValue>
  >({});
  const [previewErrors, setPreviewErrors] = useState<Record<string, string>>(
    {}
  );
  const [previewStatus, setPreviewStatus] = useState("");

  function updateFields(updater: (prev: FormField[]) => FormField[]) {
    setFields((prev) =>
      updater(prev).map((field, index) => ({ ...field, order: index }))
    );
    setDirty(true);
    setSaveMessage("");
    setError("");
  }

  function addField(
    type: FormFieldType,
    preset?: (typeof QUICK_PRESETS)[number]
  ) {
    const label =
      preset?.label ||
      `${FIELD_TYPES.find((item) => item.value === type)?.label || "Custom"} field`;
    const newField: FormField = {
      id: createFieldId(label),
      label,
      type,
      required: preset?.required ?? false,
      options: isChoiceType(type)
        ? [...(preset?.options || ["Option 1", "Option 2"])]
        : [],
      validation: preset?.validation,
      order: fields.length,
    };

    updateFields((prev) => [...prev, newField]);
  }

  function removeField(index: number) {
    const target = fields[index];
    if (!target) return;

    const remainingRequiredEmails = fields.filter(
      (f, idx) => idx !== index && f.type === "email" && f.required
    );
    if (
      target.type === "email" &&
      target.required &&
      remainingRequiredEmails.length === 0
    ) {
      setError(
        "Keep at least one required email field so confirmation emails can be sent."
      );
      return;
    }

    updateFields((prev) => prev.filter((_, idx) => idx !== index));
  }

  function moveField(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= fields.length) return;

    updateFields((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(targetIndex, 0, item);
      return next;
    });
  }

  function updateField(index: number, patch: Partial<FormField>) {
    updateFields((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const updated = { ...item, ...patch };
        if (patch.type && isChoiceType(patch.type) && updated.options.length === 0) {
          updated.options = ["Option 1", "Option 2"];
        }
        if (patch.type && !isChoiceType(patch.type)) {
          updated.options = [];
        }
        return updated;
      })
    );
  }

  function updateOption(fieldIndex: number, optionIndex: number, value: string) {
    updateFields((prev) =>
      prev.map((item, idx) => {
        if (idx !== fieldIndex) return item;
        const nextOptions = [...item.options];
        nextOptions[optionIndex] = value;
        return { ...item, options: nextOptions };
      })
    );
  }

  function addOption(fieldIndex: number) {
    updateFields((prev) =>
      prev.map((item, idx) =>
        idx === fieldIndex
          ? {
              ...item,
              options: [...item.options, `Option ${item.options.length + 1}`],
            }
          : item
      )
    );
  }

  function removeOption(fieldIndex: number, optionIndex: number) {
    updateFields((prev) =>
      prev.map((item, idx) => {
        if (idx !== fieldIndex || item.options.length <= 1) return item;
        return {
          ...item,
          options: item.options.filter((_, oIdx) => oIdx !== optionIndex),
        };
      })
    );
  }

  async function handleSaveForm() {
    setError("");
    setSaveMessage("");

    const parsed = updateFormFieldsSchema.safeParse({ formFields: fields });
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ||
          "Please fix the form configuration errors before saving."
      );
      return;
    }

    setSaving(true);
    try {
      const data = await apiFetch<{ event: EventDTO }>(
        `/api/events/${initialEvent._id}/form`,
        {
          method: "PUT",
          body: JSON.stringify({ formFields: parsed.data.formFields }),
        }
      );
      setFields(
        [...data.event.formFields].sort((a, b) => a.order - b.order)
      );
      setDirty(false);
      setSaveMessage("Registration form saved.");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save form fields."
      );
    } finally {
      setSaving(false);
    }
  }

  function handlePreviewValidate() {
    setPreviewStatus("");
    const result = validateDynamicFormAnswers(fields, previewAnswers);
    setPreviewErrors(result.errors);
    if (result.valid) {
      setPreviewStatus(
        "Validation passed—all required fields and rules look good."
      );
    }
  }

  function resetPreview() {
    setPreviewAnswers({});
    setPreviewErrors({});
    setPreviewStatus("");
  }

  return (
    <div className="space-y-6">
      {/* Top header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href={`/dashboard/events/${initialEvent._id}/edit`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0d9488] hover:underline"
          >
            ← Back to event details
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[#0f172a]">
              Registration Form Builder
            </h1>
            {dirty && (
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                Unsaved changes
              </span>
            )}
          </div>
          <p className="mt-0.5 text-sm text-[#64748b]">
            Customize participant questions for{" "}
            <span className="font-semibold text-[#0f172a]">
              {initialEvent.name}
            </span>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/dashboard/events/${initialEvent._id}/landing`}
            className="rounded-xl border border-[#dbe4e8] bg-white px-4 py-2 text-xs font-semibold text-[#0f172a] hover:bg-[#f3f7f8] sm:text-sm"
          >
            Landing page builder →
          </Link>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveForm}
            className="rounded-xl bg-[#0d9488] px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0f766e] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          >
            {saving ? "Saving form..." : "Save form"}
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

      {/* Mobile Editor / Preview tabs */}
      <div className="inline-flex rounded-xl border border-[#dbe4e8] bg-white p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileView("editor")}
          className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
            mobileView === "editor"
              ? "bg-[#f0fdfa] text-[#0f766e]"
              : "text-[#64748b]"
          }`}
        >
          Editor ({fields.length})
        </button>
        <button
          type="button"
          onClick={() => setMobileView("preview")}
          className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
            mobileView === "preview"
              ? "bg-[#f0fdfa] text-[#0f766e]"
              : "text-[#64748b]"
          }`}
        >
          Live preview
        </button>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* LEFT: Form Editor */}
        <div
          className={`space-y-5 lg:col-span-7 ${
            mobileView === "preview" ? "hidden lg:block" : ""
          }`}
        >
          {/* Add field palette */}
          <section className="rounded-2xl border border-[#dbe4e8] bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-[#0f172a]">Add a field</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {FIELD_TYPES.map((ft) => (
                <button
                  key={ft.value}
                  type="button"
                  onClick={() => addField(ft.value)}
                  className="rounded-lg border border-[#dbe4e8] bg-[#f8fbfb] px-3 py-1.5 text-xs font-semibold text-[#0f172a] transition-colors hover:border-[#0d9488] hover:bg-[#f0fdfa] hover:text-[#0f766e]"
                >
                  + {ft.label}
                </button>
              ))}
            </div>

            <div className="mt-4 border-t border-[#edf2f4] pt-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748b]">
                Quick presets
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUICK_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => addField(preset.type, preset)}
                    className="rounded-full bg-[#f0fdfa] px-2.5 py-1 text-[11px] font-medium text-[#0f766e] transition-colors hover:bg-[#ccfbf1]"
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Field list */}
          {fields.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white p-8 text-center">
              <p className="text-sm font-semibold text-[#0f172a]">
                No fields in this registration form
              </p>
              <p className="mt-1 text-xs text-[#64748b]">
                Add fields using the buttons above. Remember to include a
                required email field.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {fields.map((field, idx) => {
                const isText =
                  field.type === "short_text" || field.type === "long_text";
                const isNumber = field.type === "number";
                const isChoice = isChoiceType(field.type);

                return (
                  <article
                    key={field.id}
                    className="rounded-2xl border border-[#dbe4e8] bg-white p-5 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#edf2f4] pb-3">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#f0fdfa] text-xs font-bold text-[#0d9488]">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-semibold text-[#64748b]">
                          {FIELD_TYPES.find((t) => t.value === field.type)
                            ?.label || field.type}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveField(idx, -1)}
                          aria-label={`Move ${field.label} up`}
                          className="rounded-lg border border-[#dbe4e8] bg-white px-2.5 py-1 text-xs font-semibold text-[#0f172a] hover:bg-[#f3f7f8] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          ↑ Up
                        </button>
                        <button
                          type="button"
                          disabled={idx === fields.length - 1}
                          onClick={() => moveField(idx, 1)}
                          aria-label={`Move ${field.label} down`}
                          className="rounded-lg border border-[#dbe4e8] bg-white px-2.5 py-1 text-xs font-semibold text-[#0f172a] hover:bg-[#f3f7f8] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          ↓ Down
                        </button>
                        <button
                          type="button"
                          onClick={() => removeField(idx)}
                          aria-label={`Remove ${field.label}`}
                          className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-12">
                      <div className="sm:col-span-6">
                        <label
                          htmlFor={`field-label-${field.id}`}
                          className="block text-xs font-semibold text-[#0f172a]"
                        >
                          Field label
                        </label>
                        <input
                          id={`field-label-${field.id}`}
                          type="text"
                          value={field.label}
                          onChange={(e) =>
                            updateField(idx, { label: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-[#dbe4e8] bg-white px-3 py-2 text-sm text-[#0f172a] focus:border-[#0d9488] focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-4">
                        <label
                          htmlFor={`field-type-${field.id}`}
                          className="block text-xs font-semibold text-[#0f172a]"
                        >
                          Field type
                        </label>
                        <select
                          id={`field-type-${field.id}`}
                          value={field.type}
                          onChange={(e) =>
                            updateField(idx, {
                              type: e.target.value as FormFieldType,
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[#dbe4e8] bg-white px-3 py-2 text-sm text-[#0f172a] focus:border-[#0d9488] focus:outline-none"
                        >
                          {FIELD_TYPES.map((ft) => (
                            <option key={ft.value} value={ft.value}>
                              {ft.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-col justify-end sm:col-span-2">
                        <span className="mb-1.5 text-xs font-semibold text-[#0f172a]">
                          Required
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={field.required}
                          aria-label={`Toggle required for ${field.label}`}
                          onClick={() =>
                            updateField(idx, { required: !field.required })
                          }
                          className={`inline-flex h-8 w-14 items-center rounded-full p-1 transition-colors ${
                            field.required ? "bg-[#0d9488]" : "bg-slate-200"
                          }`}
                        >
                          <span
                            className={`h-6 w-6 rounded-full bg-white shadow-xs transition-transform ${
                              field.required ? "translate-x-6" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Options editor for dropdown / radio / checkbox */}
                    {isChoice && (
                      <div className="mt-4 rounded-xl border border-[#edf2f4] bg-[#f8fbfb] p-3.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#0f172a]">
                            Options
                          </span>
                          <button
                            type="button"
                            onClick={() => addOption(idx)}
                            className="text-xs font-semibold text-[#0d9488] hover:underline"
                          >
                            + Add option
                          </button>
                        </div>

                        <div className="mt-2.5 space-y-2">
                          {field.options.map((opt, optIdx) => (
                            <div
                              key={`${field.id}-opt-edit-${optIdx}`}
                              className="flex items-center gap-2"
                            >
                              <input
                                type="text"
                                value={opt}
                                aria-label={`Option ${optIdx + 1} for ${field.label}`}
                                onChange={(e) =>
                                  updateOption(idx, optIdx, e.target.value)
                                }
                                className="w-full rounded-lg border border-[#dbe4e8] bg-white px-3 py-1.5 text-sm text-[#0f172a] focus:border-[#0d9488] focus:outline-none"
                              />
                              <button
                                type="button"
                                disabled={field.options.length <= 1}
                                onClick={() => removeOption(idx, optIdx)}
                                aria-label={`Remove option ${optIdx + 1}`}
                                className="rounded-lg border border-[#dbe4e8] bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Optional length rules for text fields */}
                    {isText && (
                      <div className="mt-4 grid gap-3 rounded-xl border border-[#edf2f4] bg-[#f8fbfb] p-3.5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor={`min-len-${field.id}`}
                            className="block text-xs font-medium text-[#475569]"
                          >
                            Min length (optional)
                          </label>
                          <input
                            id={`min-len-${field.id}`}
                            type="number"
                            min={0}
                            value={field.validation?.minLength ?? ""}
                            onChange={(e) =>
                              updateField(idx, {
                                validation: {
                                  ...field.validation,
                                  minLength:
                                    e.target.value === ""
                                      ? undefined
                                      : Number(e.target.value),
                                },
                              })
                            }
                            placeholder="e.g. 2"
                            className="mt-1 w-full rounded-lg border border-[#dbe4e8] bg-white px-3 py-1.5 text-sm text-[#0f172a] focus:border-[#0d9488] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`max-len-${field.id}`}
                            className="block text-xs font-medium text-[#475569]"
                          >
                            Max length (optional)
                          </label>
                          <input
                            id={`max-len-${field.id}`}
                            type="number"
                            min={0}
                            value={field.validation?.maxLength ?? ""}
                            onChange={(e) =>
                              updateField(idx, {
                                validation: {
                                  ...field.validation,
                                  maxLength:
                                    e.target.value === ""
                                      ? undefined
                                      : Number(e.target.value),
                                },
                              })
                            }
                            placeholder="e.g. 100"
                            className="mt-1 w-full rounded-lg border border-[#dbe4e8] bg-white px-3 py-1.5 text-sm text-[#0f172a] focus:border-[#0d9488] focus:outline-none"
                          />
                        </div>
                      </div>
                    )}

                    {/* Optional numeric range rules */}
                    {isNumber && (
                      <div className="mt-4 grid gap-3 rounded-xl border border-[#edf2f4] bg-[#f8fbfb] p-3.5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor={`min-val-${field.id}`}
                            className="block text-xs font-medium text-[#475569]"
                          >
                            Minimum value (optional)
                          </label>
                          <input
                            id={`min-val-${field.id}`}
                            type="number"
                            value={field.validation?.min ?? ""}
                            onChange={(e) =>
                              updateField(idx, {
                                validation: {
                                  ...field.validation,
                                  min:
                                    e.target.value === ""
                                      ? undefined
                                      : Number(e.target.value),
                                },
                              })
                            }
                            placeholder="e.g. 16"
                            className="mt-1 w-full rounded-lg border border-[#dbe4e8] bg-white px-3 py-1.5 text-sm text-[#0f172a] focus:border-[#0d9488] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`max-val-${field.id}`}
                            className="block text-xs font-medium text-[#475569]"
                          >
                            Maximum value (optional)
                          </label>
                          <input
                            id={`max-val-${field.id}`}
                            type="number"
                            value={field.validation?.max ?? ""}
                            onChange={(e) =>
                              updateField(idx, {
                                validation: {
                                  ...field.validation,
                                  max:
                                    e.target.value === ""
                                      ? undefined
                                      : Number(e.target.value),
                                },
                              })
                            }
                            placeholder="e.g. 99"
                            className="mt-1 w-full rounded-lg border border-[#dbe4e8] bg-white px-3 py-1.5 text-sm text-[#0f172a] focus:border-[#0d9488] focus:outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT: Sticky Live Preview */}
        <aside
          className={`lg:sticky lg:top-6 lg:col-span-5 ${
            mobileView === "editor" ? "hidden lg:block" : ""
          }`}
        >
          <div className="rounded-2xl border border-[#dbe4e8] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between border-b border-[#edf2f4] pb-3.5">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#0d9488]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0d9488]" />
                  Live preview
                </span>
                <h2 className="mt-0.5 text-base font-bold text-[#0f172a]">
                  Register for {initialEvent.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={resetPreview}
                className="text-xs font-medium text-[#64748b] hover:text-[#0f172a]"
              >
                Reset
              </button>
            </div>

            {/* Ticket category preview */}
            {initialEvent.ticketCategories.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-semibold text-[#0f172a]">
                  Select ticket pass <span className="text-red-600">*</span>
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {initialEvent.ticketCategories.map((cat) => {
                    const remaining = Math.max(0, cat.quantity - cat.sold);
                    const selected = selectedTicketId === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedTicketId(cat.id)}
                        className={`rounded-xl border p-2.5 text-left transition-all ${
                          selected
                            ? "border-[#0d9488] bg-[#f0fdfa] ring-2 ring-[#0d9488]/10"
                            : "border-[#dbe4e8] bg-white hover:bg-[#f8fbfb]"
                        }`}
                      >
                        <p className="text-xs font-bold text-[#0f172a]">
                          {cat.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#64748b]">
                          Free · {remaining} seats left
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-5">
              {fields.length > 0 ? (
                <DynamicFormRenderer
                  fields={fields}
                  answers={previewAnswers}
                  errors={previewErrors}
                  onChange={(fieldId, value) => {
                    setPreviewAnswers((prev) => ({ ...prev, [fieldId]: value }));
                    setPreviewErrors((prev) => {
                      if (!prev[fieldId]) return prev;
                      const next = { ...prev };
                      delete next[fieldId];
                      return next;
                    });
                    setPreviewStatus("");
                  }}
                />
              ) : (
                <p className="text-sm text-[#64748b]">
                  Add fields on the left to preview the registration form.
                </p>
              )}
            </div>

            {previewStatus && (
              <div
                role="status"
                className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
              >
                {previewStatus}
              </div>
            )}

            <button
              type="button"
              onClick={handlePreviewValidate}
              disabled={fields.length === 0}
              className="mt-5 w-full rounded-xl bg-[#0f172a] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e293b] disabled:opacity-50"
            >
              Test form validation
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
