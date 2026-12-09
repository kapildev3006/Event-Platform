export type EventMode = "online" | "offline";

export type EventStatus = "draft" | "published" | "closed";

export type LandingTemplate = "classic" | "modern";

export type LandingFont = "bricolage" | "instrument" | "serif";

export type LandingSectionType =
  | "about"
  | "schedule"
  | "speakers"
  | "sponsors"
  | "venue"
  | "faqs"
  | "contact";

export interface LandingSection {
  id: string;
  type: LandingSectionType;
  order: number;
  // Section content shape varies by section type (title, body, items, etc.).
  content: Record<string, unknown>;
}

export interface LandingPageConfig {
  template: LandingTemplate;
  theme: {
    primaryColor: string;
    font: LandingFont;
  };
  headline?: string;
  tagline?: string;
  highlights?: string[];
  sections: LandingSection[];
}

export type FormFieldType =
  | "short_text"
  | "long_text"
  | "email"
  | "phone"
  | "number"
  | "dropdown"
  | "radio"
  | "checkbox"
  | "date";

export interface FormFieldValidation {
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
}

export interface FormField {
  id: string;
  label: string;
  type: FormFieldType;
  required: boolean;
  options: string[];
  validation?: FormFieldValidation;
  order: number;
}

export interface TicketCategory {
  id: string;
  name: string;
  quantity: number;
  sold: number;
}

export interface OrganizationDTO {
  _id: string;
  name: string;
  email: string;
  phone: string;
  logo?: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
}

export interface EventDTO {
  _id: string;
  orgId: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: EventMode;
  venue: string;
  organizer: string;
  contactEmail: string;
  contactPhone: string;
  banner?: string;
  logo?: string;
  status: EventStatus;
  maxRegistrations: number;
  regStart: string;
  regEnd: string;
  totalRegistered: number;
  landingPage: LandingPageConfig;
  formFields: FormField[];
  ticketCategories: TicketCategory[];
  createdAt: string;
  updatedAt?: string;
}

export type AnswerValue = string | number | boolean | string[];

export interface RegistrationDTO {
  _id: string;
  eventId: string;
  registrationId: string;
  ticketCategoryId: string;
  answers: Record<string, AnswerValue>;
  createdAt: string;
}

export interface SessionPayload {
  orgId: string;
  email: string;
  name: string;
}

export interface EventSummary {
  _id: string;
  orgId: string;
  slug: string;
  name: string;
  category: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: EventMode;
  venue: string;
  banner?: string;
  logo?: string;
  status: EventStatus;
  maxRegistrations: number;
  totalRegistered: number;
  createdAt: string;
}

export interface RecentRegistrationItem {
  _id: string;
  eventId: string;
  eventName: string;
  eventSlug: string;
  registrationId: string;
  ticketCategoryName: string;
  participantLabel: string;
  createdAt: string;
}

export interface DashboardData {
  stats: {
    totalEvents: number;
    activeEvents: number;
    totalRegistrations: number;
  };
  upcomingEvents: EventSummary[];
  pastEvents: EventSummary[];
  recentRegistrations: RecentRegistrationItem[];
}

export type PublicRegistrationState =
  | "open"
  | "not_started"
  | "ended"
  | "sold_out"
  | "closed"
  | "unpublished";

export interface ConfirmationData {
  registrationId: string;
  ticketCategoryName: string;
  participantEmail: string;
  createdAt: string;
  answers: Array<{ label: string; value: AnswerValue }>;
  event: {
    slug: string;
    name: string;
    date: string;
    startTime: string;
    endTime: string;
    mode: EventMode;
    venue: string;
    organizer: string;
    contactEmail: string;
    primaryColor: string;
  };
}

export interface EventRegistrationRow {
  _id: string;
  registrationId: string;
  ticketCategoryId: string;
  ticketCategoryName: string;
  name: string;
  email: string;
  phone: string;
  answers: Record<string, AnswerValue>;
  labeledAnswers: Array<{
    fieldId: string;
    label: string;
    value: string;
  }>;
  createdAt: string;
}

export interface EventManagementData {
  stats: {
    totalRegistered: number;
    maxRegistrations: number;
    seatsRemaining: number;
    categories: Array<{
      id: string;
      name: string;
      quantity: number;
      sold: number;
      remaining: number;
    }>;
  };
  registrations: EventRegistrationRow[];
}
