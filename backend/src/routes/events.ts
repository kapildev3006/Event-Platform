import crypto from "crypto";
import { NextFunction, Response, Router } from "express";
import { connectDB } from "../config/db";
import { AuthenticatedRequest, requireAuth } from "../middleware/auth";
import { Event, IEvent } from "../models/Event";
import { Registration, IRegistration } from "../models/Registration";
import { FormField, LandingPageConfig } from "../types";
import { getOwnedEvent } from "../utils/ownership";
import { generateUniqueSlug } from "../utils/slug";
import {
  eventPayloadSchema,
  eventStatusSchema,
  updateFormFieldsSchema,
  updateLandingPageSchema,
} from "../utils/validation";

const router = Router();

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function serializeEvent(event: IEvent) {
  return {
    _id: event._id.toString(),
    orgId: event.orgId.toString(),
    slug: event.slug,
    name: event.name,
    description: event.description,
    category: event.category,
    date: event.date.toISOString(),
    startTime: event.startTime,
    endTime: event.endTime,
    mode: event.mode,
    venue: event.venue,
    organizer: event.organizer,
    contactEmail: event.contactEmail,
    contactPhone: event.contactPhone,
    banner: event.banner,
    logo: event.logo,
    status: event.status,
    maxRegistrations: event.maxRegistrations,
    regStart: event.regStart.toISOString(),
    regEnd: event.regEnd.toISOString(),
    totalRegistered: event.totalRegistered,
    landingPage: event.landingPage,
    formFields: event.formFields,
    ticketCategories: event.ticketCategories,
    createdAt: event.createdAt.toISOString(),
    updatedAt: event.updatedAt?.toISOString(),
  };
}

function buildDefaultFormFields(): FormField[] {
  return [
    {
      id: "full_name",
      label: "Full name",
      type: "short_text",
      required: true,
      options: [],
      order: 0,
    },
    {
      id: "email",
      label: "Email address",
      type: "email",
      required: true,
      options: [],
      order: 1,
    },
    {
      id: "phone",
      label: "Phone number",
      type: "phone",
      required: true,
      options: [],
      order: 2,
    },
  ];
}

function buildDefaultLandingPage(data: {
  name: string;
  description: string;
  venue: string;
  mode: "online" | "offline";
  contactEmail: string;
  contactPhone: string;
}): LandingPageConfig {
  return {
    template: "classic",
    theme: {
      primaryColor: "#0d9488",
      font: "bricolage",
    },
    headline: data.name,
    tagline: data.description.slice(0, 140),
    highlights: [],
    sections: [
      {
        id: crypto.randomUUID(),
        type: "about",
        order: 0,
        content: {
          title: "About the event",
          body: data.description,
        },
      },
      {
        id: crypto.randomUUID(),
        type: "venue",
        order: 1,
        content: {
          title: data.mode === "online" ? "How to join online" : "Venue details",
          address:
            data.venue ||
            (data.mode === "online"
              ? "Streaming link will be emailed to registered attendees."
              : ""),
        },
      },
      {
        id: crypto.randomUUID(),
        type: "contact",
        order: 2,
        content: {
          title: "Contact organizers",
          email: data.contactEmail,
          phone: data.contactPhone,
        },
      },
    ],
  };
}

// List events belonging strictly to the authenticated organization.
router.get(
  "/",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      await connectDB();

      const query: Record<string, unknown> = {
        orgId: req.session!.orgId,
      };

      const status = typeof req.query.status === "string" ? req.query.status : "";
      if (status === "draft" || status === "published" || status === "closed") {
        query.status = status;
      }

      const search =
        typeof req.query.search === "string" ? req.query.search.trim() : "";
      if (search) {
        const regex = new RegExp(escapeRegex(search), "i");
        query.$or = [{ name: regex }, { category: regex }, { slug: regex }];
      }

      const events = await Event.find(query).sort({ createdAt: -1 });
      res.json({ events: events.map(serializeEvent) });
    } catch (error) {
      next(error);
    }
  }
);

// Create a new draft event for the authenticated organization.
router.post(
  "/",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const parsed = eventPayloadSchema.safeParse(req.body);
      if (!parsed.success) {
        const firstError =
          parsed.error.issues[0]?.message || "Invalid event details.";
        res.status(400).json({
          error: firstError,
          fieldErrors: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      await connectDB();

      const data = parsed.data;
      const slug = await generateUniqueSlug(data.name);

      const event = await Event.create({
        orgId: req.session!.orgId,
        slug,
        name: data.name,
        description: data.description,
        category: data.category,
        date: new Date(data.date),
        startTime: data.startTime,
        endTime: data.endTime,
        mode: data.mode,
        venue: data.venue,
        organizer: data.organizer,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,
        banner: data.banner,
        logo: data.logo,
        status: "draft",
        maxRegistrations: data.maxRegistrations,
        regStart: new Date(data.regStart),
        regEnd: new Date(data.regEnd),
        totalRegistered: 0,
        ticketCategories: data.ticketCategories.map((cat) => ({
          id: cat.id,
          name: cat.name,
          quantity: cat.quantity,
          sold: 0,
        })),
        formFields: buildDefaultFormFields(),
        landingPage: buildDefaultLandingPage({
          name: data.name,
          description: data.description,
          venue: data.venue,
          mode: data.mode,
          contactEmail: data.contactEmail,
          contactPhone: data.contactPhone,
        }),
      });

      res.status(201).json({ event: serializeEvent(event) });
    } catch (error) {
      next(error);
    }
  }
);

// Get a single owned event.
router.get(
  "/:id",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      await connectDB();
      const event = await getOwnedEvent(
        String(req.params.id),
        req.session!
      );

      if (!event) {
        res.status(404).json({ error: "Event not found." });
        return;
      }

      res.json({ event: serializeEvent(event) });
    } catch (error) {
      next(error);
    }
  }
);

// Update event basics, media, and ticket categories.
router.patch(
  "/:id",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      await connectDB();
      const event = await getOwnedEvent(
        String(req.params.id),
        req.session!
      );

      if (!event) {
        res.status(404).json({ error: "Event not found." });
        return;
      }

      const parsed = eventPayloadSchema.safeParse(req.body);
      if (!parsed.success) {
        const firstError =
          parsed.error.issues[0]?.message || "Invalid event details.";
        res.status(400).json({
          error: firstError,
          fieldErrors: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const data = parsed.data;

      if (data.maxRegistrations < event.totalRegistered) {
        res.status(400).json({
          error: `Maximum registrations cannot be less than current registered count (${event.totalRegistered}).`,
        });
        return;
      }

      // Preserve existing sold counts per ticket category and prevent lowering capacity below sold.
      const existingById = new Map(
        event.ticketCategories.map((cat) => [cat.id, cat])
      );
      const updatedCategories = [];

      for (const cat of data.ticketCategories) {
        const existingCat = existingById.get(cat.id);
        const sold = existingCat ? existingCat.sold : 0;
        if (cat.quantity < sold) {
          res.status(400).json({
            error: `Ticket category "${cat.name}" already has ${sold} registrations; quantity cannot be smaller.`,
          });
          return;
        }
        updatedCategories.push({
          id: cat.id,
          name: cat.name,
          quantity: cat.quantity,
          sold,
        });
      }

      event.name = data.name;
      event.description = data.description;
      event.category = data.category;
      event.date = new Date(data.date);
      event.startTime = data.startTime;
      event.endTime = data.endTime;
      event.mode = data.mode;
      event.venue = data.venue;
      event.organizer = data.organizer;
      event.contactEmail = data.contactEmail;
      event.contactPhone = data.contactPhone;
      event.banner = data.banner;
      event.logo = data.logo;
      event.maxRegistrations = data.maxRegistrations;
      event.regStart = new Date(data.regStart);
      event.regEnd = new Date(data.regEnd);
      event.ticketCategories = updatedCategories;

      await event.save();
      res.json({ event: serializeEvent(event) });
    } catch (error) {
      next(error);
    }
  }
);

// Replace dynamic registration form fields for an owned event.
router.put(
  "/:id/form",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const parsed = updateFormFieldsSchema.safeParse(req.body);
      if (!parsed.success) {
        const firstError =
          parsed.error.issues[0]?.message || "Invalid form fields.";
        res.status(400).json({
          error: firstError,
          fieldErrors: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      await connectDB();
      const event = await getOwnedEvent(
        String(req.params.id),
        req.session!
      );

      if (!event) {
        res.status(404).json({ error: "Event not found." });
        return;
      }

      // Normalize field order and keep only relevant options/validation rules per type.
      const normalizedFields: FormField[] = parsed.data.formFields.map(
        (field, idx) => {
          const isChoice =
            field.type === "dropdown" ||
            field.type === "radio" ||
            field.type === "checkbox";
          const isText =
            field.type === "short_text" || field.type === "long_text";
          const isNumber = field.type === "number";

          const validation: FormField["validation"] = {};
          if (isText && field.validation) {
            if (field.validation.minLength !== undefined) {
              validation.minLength = field.validation.minLength;
            }
            if (field.validation.maxLength !== undefined) {
              validation.maxLength = field.validation.maxLength;
            }
          }
          if (isNumber && field.validation) {
            if (field.validation.min !== undefined) {
              validation.min = field.validation.min;
            }
            if (field.validation.max !== undefined) {
              validation.max = field.validation.max;
            }
          }

          return {
            id: field.id,
            label: field.label,
            type: field.type,
            required: field.required,
            options: isChoice ? field.options : [],
            validation: Object.keys(validation).length ? validation : undefined,
            order: idx,
          };
        }
      );

      event.formFields = normalizedFields;
      await event.save();

      res.json({ event: serializeEvent(event) });
    } catch (error) {
      next(error);
    }
  }
);

// Save landing page template, theme, hero copy, banner, and sections for an owned event.
router.put(
  "/:id/landing",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const parsed = updateLandingPageSchema.safeParse(req.body);
      if (!parsed.success) {
        const firstError =
          parsed.error.issues[0]?.message || "Invalid landing page data.";
        res.status(400).json({
          error: firstError,
          fieldErrors: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      await connectDB();
      const event = await getOwnedEvent(
        String(req.params.id),
        req.session!
      );

      if (!event) {
        res.status(404).json({ error: "Event not found." });
        return;
      }

      const { banner, landingPage } = parsed.data;
      if (banner !== undefined) {
        event.banner = banner;
      }

      const cleanedHighlights = (landingPage.highlights || [])
        .map((item) => item.trim())
        .filter(Boolean);

      const normalizedSections = landingPage.sections.map((section, idx) => ({
        id: section.id,
        type: section.type,
        order: idx,
        content: section.content || {},
      }));

      event.landingPage = {
        template: landingPage.template,
        theme: landingPage.theme,
        headline: landingPage.headline,
        tagline: landingPage.tagline,
        highlights: cleanedHighlights,
        sections: normalizedSections,
      };

      await event.save();
      res.json({ event: serializeEvent(event) });
    } catch (error) {
      next(error);
    }
  }
);

function formatAnswerString(value: unknown): string {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (value === null || value === undefined) return "";
  return String(value);
}

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function parseYmdDate(value: string, endOfDay: boolean): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return endOfDay
    ? new Date(year, month, day, 23, 59, 59, 999)
    : new Date(year, month, day, 0, 0, 0, 0);
}

async function queryFilteredRegistrations(
  event: IEvent,
  queryParams: {
    search?: string;
    ticketCategoryId?: string;
    dateFrom?: string;
    dateTo?: string;
  }
): Promise<IRegistration[]> {
  const filter: Record<string, unknown> = { eventId: event._id };

  const catId = (queryParams.ticketCategoryId || "").trim();
  if (catId && catId !== "all") {
    filter.ticketCategoryId = catId;
  }

  const createdAtRange: Record<string, Date> = {};
  if (queryParams.dateFrom) {
    const start = parseYmdDate(queryParams.dateFrom, false);
    if (start) createdAtRange.$gte = start;
  }
  if (queryParams.dateTo) {
    const end = parseYmdDate(queryParams.dateTo, true);
    if (end) createdAtRange.$lte = end;
  }
  if (Object.keys(createdAtRange).length > 0) {
    filter.createdAt = createdAtRange;
  }

  const docs = await Registration.find(filter).sort({ createdAt: -1 });
  const search = (queryParams.search || "").trim().toLowerCase();
  if (!search) {
    return docs;
  }

  return docs.filter((reg) => {
    if (reg.registrationId.toLowerCase().includes(search)) return true;
    if (reg.participantEmail?.toLowerCase().includes(search)) return true;

    const answers = reg.answers || {};
    for (const val of Object.values(answers)) {
      if (formatAnswerString(val).toLowerCase().includes(search)) {
        return true;
      }
    }
    return false;
  });
}

function extractParticipantSummary(
  reg: IRegistration,
  sortedFields: FormField[]
) {
  const answers = reg.answers || {};
  const nameField =
    sortedFields.find(
      (f) => f.type === "short_text" && /name/i.test(f.label)
    ) || sortedFields.find((f) => f.type === "short_text");
  const emailField = sortedFields.find((f) => f.type === "email");
  const phoneField = sortedFields.find((f) => f.type === "phone");

  const name = nameField
    ? formatAnswerString(answers[nameField.id])
    : "";
  const email =
    reg.participantEmail ||
    (emailField ? formatAnswerString(answers[emailField.id]) : "");
  const phone = phoneField ? formatAnswerString(answers[phoneField.id]) : "";

  return {
    name: name || email || "Participant",
    email,
    phone,
  };
}

// Per-event participant management list + stats.
router.get(
  "/:id/registrations",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      await connectDB();
      const event = await getOwnedEvent(
        String(req.params.id),
        req.session!
      );

      if (!event) {
        res.status(404).json({ error: "Event not found." });
        return;
      }

      const sortedFields = [...event.formFields].sort(
        (a, b) => a.order - b.order
      );
      const categoryMap = new Map(
        event.ticketCategories.map((cat) => [cat.id, cat.name])
      );

      const docs = await queryFilteredRegistrations(event, {
        search: typeof req.query.search === "string" ? req.query.search : "",
        ticketCategoryId:
          typeof req.query.ticketCategoryId === "string"
            ? req.query.ticketCategoryId
            : "",
        dateFrom:
          typeof req.query.dateFrom === "string" ? req.query.dateFrom : "",
        dateTo: typeof req.query.dateTo === "string" ? req.query.dateTo : "",
      });

      const registrations = docs.map((reg) => {
        const summary = extractParticipantSummary(reg, sortedFields);
        const labeledAnswers = sortedFields.map((field) => ({
          fieldId: field.id,
          label: field.label,
          value: formatAnswerString(reg.answers?.[field.id]),
        }));

        return {
          _id: reg._id.toString(),
          registrationId: reg.registrationId,
          ticketCategoryId: reg.ticketCategoryId,
          ticketCategoryName:
            categoryMap.get(reg.ticketCategoryId) || "General",
          name: summary.name,
          email: summary.email,
          phone: summary.phone,
          answers: reg.answers || {},
          labeledAnswers,
          createdAt: reg.createdAt.toISOString(),
        };
      });

      res.json({
        stats: {
          totalRegistered: event.totalRegistered,
          maxRegistrations: event.maxRegistrations,
          seatsRemaining: Math.max(
            0,
            event.maxRegistrations - event.totalRegistered
          ),
          categories: event.ticketCategories.map((cat) => ({
            id: cat.id,
            name: cat.name,
            quantity: cat.quantity,
            sold: cat.sold,
            remaining: Math.max(0, cat.quantity - cat.sold),
          })),
        },
        registrations,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Export filtered participants for an owned event as a CSV download.
router.get(
  "/:id/registrations/export",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      await connectDB();
      const event = await getOwnedEvent(
        String(req.params.id),
        req.session!
      );

      if (!event) {
        res.status(404).json({ error: "Event not found." });
        return;
      }

      const sortedFields = [...event.formFields].sort(
        (a, b) => a.order - b.order
      );
      const categoryMap = new Map(
        event.ticketCategories.map((cat) => [cat.id, cat.name])
      );

      const docs = await queryFilteredRegistrations(event, {
        search: typeof req.query.search === "string" ? req.query.search : "",
        ticketCategoryId:
          typeof req.query.ticketCategoryId === "string"
            ? req.query.ticketCategoryId
            : "",
        dateFrom:
          typeof req.query.dateFrom === "string" ? req.query.dateFrom : "",
        dateTo: typeof req.query.dateTo === "string" ? req.query.dateTo : "",
      });

      const headers = [
        "Registration ID",
        "Ticket Category",
        "Registered At",
        ...sortedFields.map((field) => field.label),
      ];

      const rows = docs.map((reg) => [
        reg.registrationId,
        categoryMap.get(reg.ticketCategoryId) || "General",
        reg.createdAt.toISOString(),
        ...sortedFields.map((field) =>
          formatAnswerString(reg.answers?.[field.id])
        ),
      ]);

      const csvLines = [
        headers.map(escapeCsvCell).join(","),
        ...rows.map((row) => row.map(escapeCsvCell).join(",")),
      ];

      // Prepend UTF-8 BOM so Excel opens international characters properly.
      const csvContent = `\uFEFF${csvLines.join("\r\n")}`;

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${event.slug}-participants.csv"`
      );
      res.send(csvContent);
    } catch (error) {
      next(error);
    }
  }
);

// Publish, unpublish (draft), or close registrations for an owned event.
router.patch(
  "/:id/status",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const parsed = eventStatusSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid status value." });
        return;
      }

      await connectDB();
      const event = await getOwnedEvent(
        String(req.params.id),
        req.session!
      );

      if (!event) {
        res.status(404).json({ error: "Event not found." });
        return;
      }

      event.status = parsed.data.status;
      await event.save();

      res.json({ event: serializeEvent(event) });
    } catch (error) {
      next(error);
    }
  }
);

// Delete an owned event and its associated registrations.
router.delete(
  "/:id",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      await connectDB();
      const event = await getOwnedEvent(
        String(req.params.id),
        req.session!
      );

      if (!event) {
        res.status(404).json({ error: "Event not found." });
        return;
      }

      await Registration.deleteMany({ eventId: event._id });
      await event.deleteOne();

      res.json({ ok: true });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
