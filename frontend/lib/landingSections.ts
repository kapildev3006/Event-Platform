import { EventDTO, LandingFont, LandingSection, LandingSectionType } from "./types";

export const SECTION_LABELS: Record<LandingSectionType, string> = {
  about: "About the Event",
  schedule: "Event Schedule",
  speakers: "Speakers / Guests",
  sponsors: "Sponsors",
  venue: "Venue Details",
  faqs: "FAQs",
  contact: "Contact Information",
};

export const SECTION_TYPES: LandingSectionType[] = [
  "about",
  "schedule",
  "speakers",
  "sponsors",
  "venue",
  "faqs",
  "contact",
];

export const FONT_OPTIONS: Array<{
  value: LandingFont;
  label: string;
  description: string;
  cssFamily: string;
}> = [
  {
    value: "bricolage",
    label: "Bricolage Grotesque",
    description: "Expressive modern display",
    cssFamily: "var(--font-bricolage), ui-sans-serif, system-ui, sans-serif",
  },
  {
    value: "instrument",
    label: "Instrument Sans",
    description: "Clean geometric sans",
    cssFamily: "var(--font-instrument), ui-sans-serif, system-ui, sans-serif",
  },
  {
    value: "serif",
    label: "Lora Serif",
    description: "Editorial classic serif",
    cssFamily: "var(--font-lora), Georgia, Cambria, serif",
  },
];

export const BRAND_COLOR_SWATCHES = [
  "#0d9488",
  "#2f4bff",
  "#7c3aed",
  "#e11d48",
  "#d97706",
  "#0f172a",
];

export interface ScheduleItem {
  time: string;
  title: string;
  speaker: string;
  description: string;
}

export interface SpeakerItem {
  name: string;
  role: string;
  organization: string;
  bio: string;
  photoUrl: string;
}

export interface SponsorItem {
  name: string;
  tier: string;
  logoUrl: string;
  website: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function createSectionId(type: LandingSectionType): string {
  return `${type}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function createDefaultSection(
  type: LandingSectionType,
  order: number,
  event: EventDTO
): LandingSection {
  const id = createSectionId(type);

  switch (type) {
    case "about":
      return {
        id,
        type,
        order,
        content: {
          title: "About the event",
          body:
            event.description ||
            "Join fellow builders, practitioners, and students for an engaging day of talks, hands-on sessions, and networking.",
          imageUrl: "",
        },
      };
    case "schedule":
      return {
        id,
        type,
        order,
        content: {
          title: "Event schedule",
          items: [
            {
              time: event.startTime || "10:00",
              title: "Registration & Welcome Keynote",
              speaker: event.organizer,
              description: "Check-in, badge pickup, and opening remarks.",
            },
            {
              time: "11:30",
              title: "Main Technical Session",
              speaker: "Guest Speaker",
              description: "Deep dive workshop with live Q&A.",
            },
          ] satisfies ScheduleItem[],
        },
      };
    case "speakers":
      return {
        id,
        type,
        order,
        content: {
          title: "Speakers & guests",
          items: [
            {
              name: "Dr. Meera Nair",
              role: "Principal Systems Architect",
              organization: "CloudScale Labs",
              bio: "Leads distributed infrastructure initiatives and mentors student engineering teams.",
              photoUrl: "",
            },
          ] satisfies SpeakerItem[],
        },
      };
    case "sponsors":
      return {
        id,
        type,
        order,
        content: {
          title: "Sponsors & partners",
          items: [
            {
              name: "DevGrid Cloud",
              tier: "Gold Partner",
              logoUrl: "",
              website: "https://example.com",
            },
          ] satisfies SponsorItem[],
        },
      };
    case "venue":
      return {
        id,
        type,
        order,
        content: {
          title: event.mode === "online" ? "How to join online" : "Venue details",
          address:
            event.venue ||
            (event.mode === "online"
              ? "Live stream link will be sent via email to registered attendees."
              : "Main Auditorium, Campus Center"),
          instructions:
            event.mode === "online"
              ? "Join 10 minutes before the start time using your registration confirmation email."
              : "Carry a valid photo ID and your registration ID at the check-in desk.",
          mapUrl: "",
        },
      };
    case "faqs":
      return {
        id,
        type,
        order,
        content: {
          title: "Frequently asked questions",
          items: [
            {
              question: "Is there any registration fee?",
              answer: "No, all ticket categories for this event are completely free.",
            },
            {
              question: "How will I receive my confirmation?",
              answer:
                "Your unique registration ID is displayed immediately after submission and sent to your email.",
            },
          ] satisfies FaqItem[],
        },
      };
    case "contact":
      return {
        id,
        type,
        order,
        content: {
          title: "Contact organizers",
          email: event.contactEmail,
          phone: event.contactPhone,
          note: "Reach out with accessibility requests, group questions, or speaker inquiries.",
        },
      };
  }
}

export function getFontFamily(font: LandingFont | undefined): string {
  const found = FONT_OPTIONS.find((item) => item.value === font);
  return found?.cssFamily || FONT_OPTIONS[0].cssFamily;
}
