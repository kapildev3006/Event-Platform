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

export type AnswerValue = string | number | boolean | string[];

export interface SessionPayload {
  orgId: string;
  email: string;
  name: string;
}
