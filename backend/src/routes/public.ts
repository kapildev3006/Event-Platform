import { NextFunction, Request, Response, Router } from "express";
import { connectDB } from "../config/db";
import { Event, IEvent } from "../models/Event";
import { Organization } from "../models/Organization";
import { Registration } from "../models/Registration";
import {
  extractParticipantEmail,
  validateDynamicAnswersServer,
} from "../utils/dynamicFormValidation";
import { sendRegistrationConfirmationEmail } from "../utils/email";
import { generateRegistrationId } from "../utils/registrationId";

const router = Router();

export type PublicRegistrationState =
  | "open"
  | "not_started"
  | "ended"
  | "sold_out"
  | "closed"
  | "unpublished";

function computeRegistrationState(
  event: IEvent,
  orgActive: boolean,
  now = new Date()
): PublicRegistrationState {
  if (!orgActive || event.status === "draft") {
    return "unpublished";
  }
  if (event.status === "closed") {
    return "closed";
  }
  if (now < event.regStart) {
    return "not_started";
  }
  if (now > event.regEnd) {
    return "ended";
  }

  const hasOverallCapacity = event.totalRegistered < event.maxRegistrations;
  const hasCategoryCapacity = event.ticketCategories.some(
    (cat) => cat.sold < cat.quantity
  );

  if (!hasOverallCapacity || !hasCategoryCapacity) {
    return "sold_out";
  }

  return "open";
}

function serializePublicEvent(event: IEvent) {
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
    formFields: [...event.formFields].sort((a, b) => a.order - b.order),
    ticketCategories: event.ticketCategories,
    createdAt: event.createdAt.toISOString(),
  };
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

// Fetch a public event landing page, form fields, ticket categories, and current state.
router.get(
  "/events/:slug",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await connectDB();

      const slug = String(req.params.slug || "").toLowerCase().trim();
      const event = await Event.findOne({ slug });
      if (!event) {
        res.status(404).json({ error: "Event not found." });
        return;
      }

      const org = await Organization.findById(event.orgId).select("isActive");
      const orgActive = Boolean(org?.isActive);
      const state = computeRegistrationState(event, orgActive);

      if (state === "unpublished") {
        res.json({
          state: "unpublished",
          event: {
            _id: event._id.toString(),
            slug: event.slug,
            name: event.name,
            organizer: event.organizer,
            status: event.status,
          },
        });
        return;
      }

      res.json({
        state,
        event: serializePublicEvent(event),
      });
    } catch (error) {
      next(error);
    }
  }
);

// Submit a participant registration with atomic capacity reservation and rollback on failure.
router.post(
  "/events/:slug/register",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await connectDB();

      const slug = String(req.params.slug || "").toLowerCase().trim();
      const event = await Event.findOne({ slug });
      if (!event) {
        res.status(404).json({ error: "Event not found." });
        return;
      }

      const org = await Organization.findById(event.orgId).select("isActive");
      const state = computeRegistrationState(event, Boolean(org?.isActive));

      if (state !== "open") {
        const stateMessages: Record<
          Exclude<PublicRegistrationState, "open">,
          string
        > = {
          unpublished: "This event is not published yet.",
          closed: "Registration has been closed by the organizer.",
          not_started: "Registration has not started yet.",
          ended: "Registration has ended.",
          sold_out: "This event is sold out.",
        };
        res.status(409).json({ error: stateMessages[state] });
        return;
      }

      const ticketCategoryId =
        typeof req.body?.ticketCategoryId === "string"
          ? req.body.ticketCategoryId.trim()
          : "";

      const selectedCategory = event.ticketCategories.find(
        (cat) => cat.id === ticketCategoryId
      );
      if (!selectedCategory) {
        res.status(400).json({ error: "Please select a valid ticket category." });
        return;
      }

      if (selectedCategory.sold >= selectedCategory.quantity) {
        res.status(409).json({
          error: `No seats left for "${selectedCategory.name}".`,
        });
        return;
      }

      const sortedFields = [...event.formFields].sort(
        (a, b) => a.order - b.order
      );
      const validation = validateDynamicAnswersServer(
        sortedFields,
        req.body?.answers || {}
      );

      if (!validation.success) {
        res.status(400).json({
          error: validation.error || "Please check your registration details.",
          fieldErrors: validation.fieldErrors,
        });
        return;
      }

      const participantEmail = extractParticipantEmail(
        sortedFields,
        validation.sanitizedAnswers
      );

      if (participantEmail) {
        const alreadyRegistered = await Registration.exists({
          eventId: event._id,
          participantEmail,
        });
        if (alreadyRegistered) {
          res.status(409).json({
            error: "This email is already registered for this event.",
          });
          return;
        }
      }

      // Reserve one seat atomically: event must be published, within dates,
      // under overall maxRegistrations, and under the selected category quantity.
      const now = new Date();
      const updateResult = await Event.updateOne(
        {
          _id: event._id,
          status: "published",
          regStart: { $lte: now },
          regEnd: { $gte: now },
          $expr: { $lt: ["$totalRegistered", "$maxRegistrations"] },
          ticketCategories: {
            $elemMatch: {
              id: ticketCategoryId,
              sold: { $lt: selectedCategory.quantity },
            },
          },
        },
        {
          $inc: {
            totalRegistered: 1,
            "ticketCategories.$.sold": 1,
          },
        }
      );

      if (updateResult.modifiedCount === 0) {
        res.status(409).json({ error: "Registration is sold out or closed." });
        return;
      }

      const registrationId = await generateRegistrationId(event.slug);

      try {
        await Registration.create({
          eventId: event._id,
          registrationId,
          ticketCategoryId,
          participantEmail,
          answers: validation.sanitizedAnswers,
        });
      } catch (insertError) {
        // Roll back the reserved seat counters if inserting the registration document fails.
        await Event.updateOne(
          { _id: event._id, "ticketCategories.id": ticketCategoryId },
          {
            $inc: {
              totalRegistered: -1,
              "ticketCategories.$.sold": -1,
            },
          }
        );

        if (isDuplicateKeyError(insertError)) {
          res.status(409).json({
            error: "This email is already registered for this event.",
          });
          return;
        }

        throw insertError;
      }

      const publicAppUrl =
        process.env.PUBLIC_APP_URL ||
        process.env.FRONTEND_URL ||
        "http://localhost:3000";
      const confirmationUrl = `${publicAppUrl}/event/${event.slug}/confirmation?rid=${encodeURIComponent(
        registrationId
      )}`;

      let emailSent = false;
      if (participantEmail) {
        try {
          emailSent = await sendRegistrationConfirmationEmail({
            to: participantEmail,
            eventName: event.name,
            eventDate: event.date.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            }),
            startTime: event.startTime,
            endTime: event.endTime,
            mode: event.mode,
            venue: event.venue,
            organizer: event.organizer,
            contactEmail: event.contactEmail,
            ticketCategoryName: selectedCategory.name,
            registrationId,
            confirmationUrl,
          });
        } catch (emailErr) {
          console.error("Confirmation email failed:", emailErr);
        }
      }

      res.status(201).json({
        registrationId,
        eventSlug: event.slug,
        ticketCategoryName: selectedCategory.name,
        emailSent,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Fetch confirmation pass details for a completed registration.
router.get(
  "/events/:slug/confirmation",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await connectDB();

      const slug = String(req.params.slug || "").toLowerCase().trim();
      const rid =
        typeof req.query.rid === "string" ? req.query.rid.trim() : "";

      if (!rid) {
        res.status(400).json({ error: "Registration ID is required." });
        return;
      }

      const event = await Event.findOne({ slug });
      if (!event) {
        res.status(404).json({ error: "Event not found." });
        return;
      }

      const registration = await Registration.findOne({
        eventId: event._id,
        registrationId: rid,
      });

      if (!registration) {
        res.status(404).json({ error: "Registration record not found." });
        return;
      }

      const categoryName =
        event.ticketCategories.find(
          (cat) => cat.id === registration.ticketCategoryId
        )?.name || "General";

      const sortedFields = [...event.formFields].sort(
        (a, b) => a.order - b.order
      );
      const formattedAnswers = sortedFields
        .map((field) => ({
          label: field.label,
          value: registration.answers?.[field.id],
        }))
        .filter(
          (item) =>
            item.value !== undefined &&
            item.value !== "" &&
            !(Array.isArray(item.value) && item.value.length === 0)
        );

      res.json({
        confirmation: {
          registrationId: registration.registrationId,
          ticketCategoryName: categoryName,
          participantEmail: registration.participantEmail || "",
          createdAt: registration.createdAt.toISOString(),
          answers: formattedAnswers,
          event: {
            slug: event.slug,
            name: event.name,
            date: event.date.toISOString(),
            startTime: event.startTime,
            endTime: event.endTime,
            mode: event.mode,
            venue: event.venue,
            organizer: event.organizer,
            contactEmail: event.contactEmail,
            primaryColor: event.landingPage?.theme?.primaryColor || "#0d9488",
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
