import mongoose from "mongoose";
import { Event, IEvent } from "../models/Event";
import { SessionPayload } from "../types";

/**
 * Server-side access control helper.
 * Always filters by both event _id and the authenticated organization's orgId
 * so one organization can never read, edit, or delete another organization's events.
 */
export async function getOwnedEvent(
  eventId: string,
  session: SessionPayload
): Promise<IEvent | null> {
  if (!mongoose.isValidObjectId(eventId)) {
    return null;
  }

  return Event.findOne({
    _id: eventId,
    orgId: session.orgId,
  });
}
