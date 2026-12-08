import { z } from "zod";

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Organization name must be at least 2 characters.")
    .max(100, "Organization name must be 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .transform((val) => val.toLowerCase()),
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
    .email("Please enter a valid email address.")
    .transform((val) => val.toLowerCase()),
  password: z.string().min(1, "Password is required."),
});

export const ticketCategoryInputSchema = z.object({
  id: z.string().trim().min(1, "Ticket category ID is required."),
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

function isValidDateString(value: string): boolean {
  return !Number.isNaN(Date.parse(value));
}

export const eventPayloadSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Event name must be at least 3 characters.")
      .max(120, "Event name must be 120 characters or fewer."),
    description: z
      .string()
      .trim()
      .min(10, "Please provide a short event description (at least 10 characters).")
      .max(4000, "Description must be 4000 characters or fewer."),
    category: z
      .string()
      .trim()
      .min(2, "Event category is required.")
      .max(60, "Category must be 60 characters or fewer."),
    date: z.string().refine(isValidDateString, "Please enter a valid event date."),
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
    banner: z.string().trim().optional().default(""),
    logo: z.string().trim().optional().default(""),
    maxRegistrations: z.coerce
      .number()
      .int("Maximum registrations must be a whole number.")
      .min(1, "Maximum registrations must be at least 1."),
    regStart: z
      .string()
      .refine(isValidDateString, "Please enter a valid registration start date."),
    regEnd: z
      .string()
      .refine(isValidDateString, "Please enter a valid registration end date."),
    ticketCategories: z
      .array(ticketCategoryInputSchema)
      .min(1, "Add at least one ticket category."),
  })
  .superRefine((data, ctx) => {
    if (data.mode === "offline" && !data.venue.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["venue"],
        message: "Venue address is required for offline events.",
      });
    }

    if (new Date(data.regEnd).getTime() < new Date(data.regStart).getTime()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["regEnd"],
        message: "Registration end date must be after the start date.",
      });
    }
  });

export const eventStatusSchema = z.object({
  status: z.enum(["draft", "published", "closed"]),
});
