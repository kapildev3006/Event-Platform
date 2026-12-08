import crypto from "crypto";
import { Event } from "../models/Event";

/**
 * Generates a unique, readable slug from the event name (e.g. "techfest-2027").
 * If the base slug is taken, appends a numeric suffix (-2, -3, ...).
 */
export async function generateUniqueSlug(eventName: string): Promise<string> {
  const base = eventName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  const rootSlug = base || "event";

  const rootExists = await Event.exists({ slug: rootSlug });
  if (!rootExists) {
    return rootSlug;
  }

  for (let suffix = 2; suffix <= 20; suffix++) {
    const candidate = `${rootSlug}-${suffix}`;
    const exists = await Event.exists({ slug: candidate });
    if (!exists) {
      return candidate;
    }
  }

  // Fallback random suffix if many similarly named events exist.
  return `${rootSlug}-${crypto.randomBytes(2).toString("hex")}`;
}
