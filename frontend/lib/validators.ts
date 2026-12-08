import { z } from "zod";
import { AnswerValue, FormField } from "./types";

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Organization name must be at least 2 characters.")
    .max(100, "Organization name must be 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .min(7, "Phone number must be at least 7 digits.")
    .max(20, "Phone number must be 20 characters or fewer.")
    .regex(/^[+\d\s()-]+$/, "Please enter a valid phone number."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters.")
    .max(100, "Password must be 100 characters or fewer."),
  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or fewer.")
    .optional()
    .default(""),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

function isValidDateString(value: string): boolean {
  return Boolean(value) && !Number.isNaN(Date.parse(value));
}

export const eventBasicsSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Event name must be at least 3 characters.")
      .max(120, "Event name must be 120 characters or fewer."),
    description: z
      .string()
      .trim()
      .min(10, "Please enter at least 10 characters describing the event.")
      .max(4000, "Description must be 4000 characters or fewer."),
    category: z
      .string()
      .trim()
      .min(2, "Category is required.")
      .max(60, "Category must be 60 characters or fewer."),
    date: z.string().refine(isValidDateString, "Please select an event date."),
    startTime: z.string().trim().min(1, "Start time is required."),
    endTime: z.string().trim().min(1, "End time is required."),
    mode: z.enum(["online", "offline"]),
    venue: z.string().trim().max(250).optional().default(""),
    organizer: z
      .string()
      .trim()
      .min(2, "Organizer name is required.")
      .max(120),
    contactEmail: z
      .string()
      .trim()
      .email("Please enter a valid contact email."),
    contactPhone: z
      .string()
      .trim()
      .min(7, "Contact phone must be at least 7 digits.")
      .max(20)
      .regex(/^[+\d\s()-]+$/, "Please enter a valid contact phone number."),
  })
  .superRefine((data, ctx) => {
    if (data.mode === "offline" && !data.venue.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["venue"],
        message: "Venue address is required for offline events.",
      });
    }
  });

export const ticketCategoryInputSchema = z.object({
  id: z.string().trim().min(1),
  name: z
    .string()
    .trim()
    .min(1, "Ticket category name is required.")
    .max(60, "Ticket category name must be 60 characters or fewer."),
  quantity: z.coerce
    .number()
    .int("Quantity must be a whole number.")
    .min(1, "Quantity must be at least 1."),
});

export const eventTicketsSchema = z
  .object({
    maxRegistrations: z.coerce
      .number()
      .int("Maximum registrations must be a whole number.")
      .min(1, "Maximum registrations must be at least 1."),
    regStart: z
      .string()
      .refine(isValidDateString, "Please enter a registration start date."),
    regEnd: z
      .string()
      .refine(isValidDateString, "Please enter a registration end date."),
    ticketCategories: z
      .array(ticketCategoryInputSchema)
      .min(1, "Add at least one ticket category."),
  })
  .superRefine((data, ctx) => {
    if (new Date(data.regEnd).getTime() < new Date(data.regStart).getTime()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["regEnd"],
        message: "Registration end date must be after the start date.",
      });
    }
  });

const optionalInt = z.preprocess(
  (val) => (val === "" || val === null || val === undefined ? undefined : val),
  z.coerce.number().int("Must be a whole number.").min(0).optional()
);

const optionalNumber = z.preprocess(
  (val) => (val === "" || val === null || val === undefined ? undefined : val),
  z.coerce.number().optional()
);

export const formFieldSchema = z
  .object({
    id: z.string().trim().min(1).max(64),
    label: z
      .string()
      .trim()
      .min(1, "Field label is required.")
      .max(120, "Field label must be 120 characters or fewer."),
    type: z.enum([
      "short_text",
      "long_text",
      "email",
      "phone",
      "number",
      "dropdown",
      "radio",
      "checkbox",
      "date",
    ]),
    required: z.boolean(),
    options: z
      .array(z.string().trim().min(1, "Option text cannot be empty."))
      .default([]),
    validation: z
      .object({
        minLength: optionalInt,
        maxLength: optionalInt,
        min: optionalNumber,
        max: optionalNumber,
      })
      .optional(),
    order: z.coerce.number().int().min(0),
  })
  .superRefine((field, ctx) => {
    if (
      (field.type === "dropdown" ||
        field.type === "radio" ||
        field.type === "checkbox") &&
      field.options.length === 0
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["options"],
        message: `"${field.label}" needs at least one option.`,
      });
    }

    if (
      field.validation?.minLength !== undefined &&
      field.validation?.maxLength !== undefined &&
      field.validation.maxLength < field.validation.minLength
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["validation", "maxLength"],
        message: `"${field.label}": max length must be at least min length.`,
      });
    }

    if (
      field.validation?.min !== undefined &&
      field.validation?.max !== undefined &&
      field.validation.max < field.validation.min
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["validation", "max"],
        message: `"${field.label}": maximum value must be at least minimum value.`,
      });
    }
  });

export const updateFormFieldsSchema = z
  .object({
    formFields: z
      .array(formFieldSchema)
      .min(1, "Add at least one registration form field."),
  })
  .superRefine((data, ctx) => {
    const hasRequiredEmail = data.formFields.some(
      (field) => field.type === "email" && field.required
    );
    if (!hasRequiredEmail) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["formFields"],
        message:
          "Keep at least one required email field so confirmation emails can be sent.",
      });
    }
  });

/**
 * Dynamically validates participant answers against an event's formFields using Zod.
 * Shared between the Phase 3 Live Preview and the Phase 5 Public Registration Form.
 */
export function validateDynamicFormAnswers(
  fields: FormField[],
  answers: Record<string, AnswerValue>
): { valid: boolean; errors: Record<string, string> } {
  const shape: Record<string, z.ZodTypeAny> = {};

  for (const field of fields) {
    switch (field.type) {
      case "email": {
        const base = z.string().trim();
        shape[field.id] = field.required
          ? base
              .min(1, `${field.label} is required.`)
              .email(`Please enter a valid email for ${field.label}.`)
          : base.refine(
              (v) => v === "" || z.string().email().safeParse(v).success,
              `Please enter a valid email for ${field.label}.`
            );
        break;
      }
      case "phone": {
        const phoneRegex = /^[+\d\s()-]{7,20}$/;
        const base = z.string().trim();
        shape[field.id] = field.required
          ? base
              .min(1, `${field.label} is required.`)
              .regex(phoneRegex, `Please enter a valid phone number for ${field.label}.`)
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
          });
        break;
      }
      case "checkbox": {
        const base = z.array(z.string());
        shape[field.id] = field.required
          ? base.min(1, `Select at least one option for ${field.label}.`)
          : base;
        break;
      }
      case "dropdown":
      case "radio": {
        const base = z.string().trim();
        shape[field.id] = field.required
          ? base.min(1, `Please choose an option for ${field.label}.`)
          : base;
        break;
      }
      case "date": {
        const base = z.string().trim();
        shape[field.id] = field.required
          ? base
              .min(1, `${field.label} is required.`)
              .refine(isValidDateString, `Please enter a valid date for ${field.label}.`)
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

  const normalizedInput: Record<string, unknown> = {};
  for (const field of fields) {
    const raw = answers[field.id];
    if (field.type === "checkbox") {
      normalizedInput[field.id] = Array.isArray(raw) ? raw : [];
    } else {
      normalizedInput[field.id] = raw ?? "";
    }
  }

  const schema = z.object(shape);
  const parsed = schema.safeParse(normalizedInput);
  if (parsed.success) {
    return { valid: true, errors: {} };
  }

  const errors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const key = String(issue.path[0] || "");
    if (key && !errors[key]) {
      errors[key] = issue.message;
    }
  }

  return { valid: false, errors };
}
