"use client";

import { AnswerValue, FormField } from "@/lib/types";

interface DynamicFormRendererProps {
  fields: FormField[];
  answers: Record<string, AnswerValue>;
  errors?: Record<string, string>;
  onChange: (fieldId: string, value: AnswerValue) => void;
  accentColor?: string;
  disabled?: boolean;
}

function getConstraintHint(field: FormField): string {
  if (field.type === "short_text" || field.type === "long_text") {
    const min = field.validation?.minLength;
    const max = field.validation?.maxLength;
    if (min !== undefined && max !== undefined) {
      return `${min}–${max} characters`;
    }
    if (min !== undefined) return `Minimum ${min} characters`;
    if (max !== undefined) return `Maximum ${max} characters`;
  }

  if (field.type === "number") {
    const min = field.validation?.min;
    const max = field.validation?.max;
    if (min !== undefined && max !== undefined) {
      return `Range: ${min} to ${max}`;
    }
    if (min !== undefined) return `Minimum: ${min}`;
    if (max !== undefined) return `Maximum: ${max}`;
  }

  return "";
}

export function DynamicFormRenderer({
  fields,
  answers,
  errors = {},
  onChange,
  accentColor = "#0d9488",
  disabled = false,
}: DynamicFormRendererProps) {
  const inputClass =
    "mt-1.5 w-full rounded-xl border border-[#dbe4e8] bg-white px-3.5 py-2.5 text-sm text-[#0f172a] placeholder:text-[#94a3b8] transition-colors focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none disabled:bg-[#f8fbfb] disabled:text-[#64748b]";

  return (
    <div className="space-y-4">
      {fields.map((field) => {
        const value = answers[field.id];
        const error = errors[field.id];
        const hint = getConstraintHint(field);
        const inputId = `dyn-field-${field.id}`;

        return (
          <div key={field.id}>
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor={
                  field.type === "radio" || field.type === "checkbox"
                    ? undefined
                    : inputId
                }
                className="block text-sm font-medium text-[#0f172a]"
              >
                {field.label}
                {field.required && (
                  <span className="ml-0.5 text-red-600">*</span>
                )}
              </label>
              {hint && (
                <span className="text-[11px] text-[#64748b]">{hint}</span>
              )}
            </div>

            {field.type === "short_text" && (
              <input
                id={inputId}
                type="text"
                disabled={disabled}
                value={typeof value === "string" ? value : ""}
                onChange={(e) => onChange(field.id, e.target.value)}
                placeholder={`Enter ${field.label.toLowerCase()}`}
                className={inputClass}
              />
            )}

            {field.type === "long_text" && (
              <textarea
                id={inputId}
                rows={3}
                disabled={disabled}
                value={typeof value === "string" ? value : ""}
                onChange={(e) => onChange(field.id, e.target.value)}
                placeholder={`Enter ${field.label.toLowerCase()}`}
                className={inputClass}
              />
            )}

            {field.type === "email" && (
              <input
                id={inputId}
                type="email"
                disabled={disabled}
                value={typeof value === "string" ? value : ""}
                onChange={(e) => onChange(field.id, e.target.value)}
                placeholder="name@example.com"
                className={inputClass}
              />
            )}

            {field.type === "phone" && (
              <input
                id={inputId}
                type="tel"
                disabled={disabled}
                value={typeof value === "string" ? value : ""}
                onChange={(e) => onChange(field.id, e.target.value)}
                placeholder="+91 98765 43210"
                className={inputClass}
              />
            )}

            {field.type === "number" && (
              <input
                id={inputId}
                type="number"
                disabled={disabled}
                value={value === undefined ? "" : String(value)}
                onChange={(e) => onChange(field.id, e.target.value)}
                placeholder="0"
                className={inputClass}
              />
            )}

            {field.type === "date" && (
              <input
                id={inputId}
                type="date"
                disabled={disabled}
                value={typeof value === "string" ? value : ""}
                onChange={(e) => onChange(field.id, e.target.value)}
                className={inputClass}
              />
            )}

            {field.type === "dropdown" && (
              <select
                id={inputId}
                disabled={disabled}
                value={typeof value === "string" ? value : ""}
                onChange={(e) => onChange(field.id, e.target.value)}
                className={inputClass}
              >
                <option value="">Select an option...</option>
                {field.options.map((option, idx) => (
                  <option key={`${field.id}-opt-${idx}`} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            )}

            {field.type === "radio" && (
              <div className="mt-2 space-y-2">
                {field.options.map((option, idx) => {
                  const radioId = `${inputId}-${idx}`;
                  const checked = value === option;
                  return (
                    <label
                      key={radioId}
                      htmlFor={radioId}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#dbe4e8] bg-white px-3.5 py-2.5 text-sm text-[#0f172a] transition-colors hover:bg-[#f8fbfb]"
                    >
                      <input
                        id={radioId}
                        name={inputId}
                        type="radio"
                        disabled={disabled}
                        checked={checked}
                        onChange={() => onChange(field.id, option)}
                        style={{ accentColor }}
                        className="h-4 w-4"
                      />
                      <span>{option}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {field.type === "checkbox" && (
              <div className="mt-2 space-y-2">
                {field.options.map((option, idx) => {
                  const checkId = `${inputId}-${idx}`;
                  const selected = Array.isArray(value) ? value : [];
                  const isChecked = selected.includes(option);
                  return (
                    <label
                      key={checkId}
                      htmlFor={checkId}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#dbe4e8] bg-white px-3.5 py-2.5 text-sm text-[#0f172a] transition-colors hover:bg-[#f8fbfb]"
                    >
                      <input
                        id={checkId}
                        type="checkbox"
                        disabled={disabled}
                        checked={isChecked}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...selected, option]
                            : selected.filter((item) => item !== option);
                          onChange(field.id, next);
                        }}
                        style={{ accentColor }}
                        className="h-4 w-4 rounded"
                      />
                      <span>{option}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {error && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                {error}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
