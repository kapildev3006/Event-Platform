import { z } from "zod";
import { AnswerValue, FormField } from "../types";

function isValidDateString(value: string): boolean {
  return Boolean(value) && !Number.isNaN(Date.parse(value));
}

/**
 * Builds a Zod object schema dynamically from an event's formFields
 * and validates/sanitizes submitted answers on the server.
 */
export function validateDynamicAnswersServer(
  fields: FormField[],
  rawAnswers: Record<string, unknown>
): {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  sanitizedAnswers: Record<string, AnswerValue>;
} {
  const shape: Record<string, z.ZodTypeAny> = {};
  const normalizedInput: Record<string, unknown> = {};

  for (const field of fields) {
    const raw = rawAnswers?.[field.id];
    normalizedInput[field.id] =
      field.type === "checkbox" ? (Array.isArray(raw) ? raw : []) : (raw ?? "");

    switch (field.type) {
      case "email": {
        const base = z.string().trim();
        shape[field.id] = field.required
          ? base
              .min(1, `${field.label} is required.`)
              .email(`Please enter a valid email for ${field.label}.`)
              .transform((v) => v.toLowerCase())
          : base
              .refine(
                (v) => v === "" || z.string().email().safeParse(v).success,
                `Please enter a valid email for ${field.label}.`
              )
              .transform((v) => v.toLowerCase());
        break;
      }
      case "phone": {
        const phoneRegex = /^[+\d\s()-]{7,20}$/;
        const base = z.string().trim();
        shape[field.id] = field.required
          ? base
              .min(1, `${field.label} is required.`)
              .regex(
                phoneRegex,
                `Please enter a valid phone number for ${field.label}.`
              )
          : base.refine(
              (v) => v === "" || phoneRegex.test(v),
              `Please enter a valid phone number for ${field.label}.`
            );
        break;
      }
      case "number": {
        const min = field.validation?.min;
        const max = field.validation?.max;
        shape[field.id] = z
          .union([z.string(), z.number()])
          .transform((val) => String(val ?? "").trim())
          .superRefine((str, ctx) => {
            if (!str) {
              if (field.required) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  message: `${field.label} is required.`,
                });
              }
              return;
            }
            const num = Number(str);
            if (!Number.isFinite(num)) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: `${field.label} must be a valid number.`,
              });
              return;
            }
            if (min !== undefined && num < min) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: `${field.label} must be at least ${min}.`,
              });
            }
            if (max !== undefined && num > max) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: `${field.label} must be at most ${max}.`,
              });
            }
          })
          .transform((str) => (str === "" ? "" : Number(str)));
        break;
      }
      case "checkbox": {
        const allowed = new Set(field.options);
        const base = z
          .array(z.string())
          .refine(
            (arr) => arr.every((opt) => allowed.has(opt)),
            `Invalid selection for ${field.label}.`
          );
        shape[field.id] = field.required
          ? base.min(1, `Select at least one option for ${field.label}.`)
          : base;
        break;
      }
      case "dropdown":
      case "radio": {
        const allowed = new Set(field.options);
        const base = z.string().trim();
        shape[field.id] = field.required
          ? base
              .min(1, `Please choose an option for ${field.label}.`)
              .refine(
                (v) => allowed.has(v),
                `Please choose a valid option for ${field.label}.`
              )
          : base.refine(
              (v) => v === "" || allowed.has(v),
              `Please choose a valid option for ${field.label}.`
            );
        break;
      }
      case "date": {
        const base = z.string().trim();
        shape[field.id] = field.required
          ? base
              .min(1, `${field.label} is required.`)
              .refine(
                isValidDateString,
                `Please enter a valid date for ${field.label}.`
              )
          : base.refine(
              (v) => v === "" || isValidDateString(v),
              `Please enter a valid date for ${field.label}.`
            );
        break;
      }
      case "short_text":
      case "long_text":
      default: {
        const minLen = field.validation?.minLength;
        const maxLen = field.validation?.maxLength;
        shape[field.id] = z
          .string()
          .trim()
          .superRefine((str, ctx) => {
            if (!str) {
              if (field.required) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  message: `${field.label} is required.`,
                });
              }
              return;
            }
            if (minLen !== undefined && str.length < minLen) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: `${field.label} must be at least ${minLen} characters.`,
              });
            }
            if (maxLen !== undefined && str.length > maxLen) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: `${field.label} must be ${maxLen} characters or fewer.`,
              });
            }
          });
        break;
      }
    }
  }

  const schema = z.object(shape);
  const parsed = schema.safeParse(normalizedInput);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || "");
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid registration details.",
      fieldErrors,
      sanitizedAnswers: {},
    };
  }

  return {
    success: true,
    sanitizedAnswers: parsed.data as Record<string, AnswerValue>,
  };
}

export function extractParticipantEmail(
  fields: FormField[],
  answers: Record<string, AnswerValue>
): string | undefined {
  const emailField = fields.find((f) => f.type === "email");
  if (!emailField) return undefined;
  const raw = answers[emailField.id];
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim().toLowerCase();
  return trimmed || undefined;
}
