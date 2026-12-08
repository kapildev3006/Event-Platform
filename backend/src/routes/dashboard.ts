import { NextFunction, Response, Router } from "express";
import { connectDB } from "../config/db";
import { AuthenticatedRequest, requireAuth } from "../middleware/auth";
import { Event, IEvent } from "../models/Event";
import { Registration } from "../models/Registration";

const router = Router();

function serializeEventSummary(event: IEvent) {
  return {
    _id: event._id.toString(),
    orgId: event.orgId.toString(),
    slug: event.slug,
    name: event.name,
    category: event.category,
    date: event.date.toISOString(),
    startTime: event.startTime,
    endTime: event.endTime,
    mode: event.mode,
    venue: event.venue,
    banner: event.banner,
    logo: event.logo,
    status: event.status,
    maxRegistrations: event.maxRegistrations,
    totalRegistered: event.totalRegistered,
    createdAt: event.createdAt.toISOString(),
  };
}

router.get(
  "/",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      await connectDB();

      const orgId = req.session!.orgId;
      const events = await Event.find({ orgId }).sort({ date: 1 });

      // Start of today (local server time) so today's events count as upcoming.
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);

      const upcomingEvents = events
        .filter((ev) => ev.date >= startOfToday)
        .map(serializeEventSummary);

      const pastEvents = events
        .filter((ev) => ev.date < startOfToday)
        .sort((a, b) => b.date.getTime() - a.date.getTime())
        .map(serializeEventSummary);

      const totalEvents = events.length;
      const activeEvents = events.filter((ev) => ev.status === "published").length;
      const totalRegistrations = events.reduce(
        (sum, ev) => sum + (ev.totalRegistered || 0),
        0
      );

      const eventMap = new Map(events.map((ev) => [ev._id.toString(), ev]));
      const eventIds = events.map((ev) => ev._id);

      const recentDocs =
        eventIds.length > 0
          ? await Registration.find({ eventId: { $in: eventIds } })
              .sort({ createdAt: -1 })
              .limit(8)
          : [];

      const recentRegistrations = recentDocs.map((reg) => {
        const parentEvent = eventMap.get(reg.eventId.toString());
        const categoryName =
          parentEvent?.ticketCategories.find(
            (cat) => cat.id === reg.ticketCategoryId
          )?.name || "General";

        // Pick common answer keys if present (full name / email) for quick overview display.
        const answerEntries = Object.values(reg.answers || {});
        const firstText =
          typeof answerEntries[0] === "string" ? answerEntries[0] : "";

        return {
          _id: reg._id.toString(),
          eventId: reg.eventId.toString(),
          eventName: parentEvent?.name || "Event",
          eventSlug: parentEvent?.slug || "",
          registrationId: reg.registrationId,
          ticketCategoryName: categoryName,
          participantLabel: reg.participantEmail || firstText || "Participant",
          createdAt: reg.createdAt.toISOString(),
        };
      });

      res.json({
        stats: {
          totalEvents,
          activeEvents,
          totalRegistrations,
        },
        upcomingEvents,
        pastEvents,
        recentRegistrations,
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
