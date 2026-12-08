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
