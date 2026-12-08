import mongoose, { Document, Model, Schema, Types } from "mongoose";
import {
  EventMode,
  EventStatus,
  FormField,
  LandingPageConfig,
  TicketCategory,
} from "../types";

export interface IEvent extends Document {
  orgId: Types.ObjectId;
  slug: string;
  name: string;
  description: string;
  category: string;
  date: Date;
  startTime: string;
  endTime: string;
  mode: EventMode;
  venue: string;
  organizer: string;
  contactEmail: string;
  contactPhone: string;
  banner: string;
  logo: string;
  status: EventStatus;
  maxRegistrations: number;
  regStart: Date;
  regEnd: Date;
  totalRegistered: number;
  landingPage: LandingPageConfig;
  formFields: FormField[];
  ticketCategories: TicketCategory[];
  createdAt: Date;
  updatedAt: Date;
}

const landingSectionSchema = new Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: ["about", "schedule", "speakers", "sponsors", "venue", "faqs", "contact"],
      required: true,
    },
    order: { type: Number, required: true },
    content: { type: Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const landingPageSchema = new Schema(
  {
    template: {
      type: String,
      enum: ["classic", "modern"],
      default: "classic",
    },
    theme: {
      primaryColor: { type: String, default: "#2f4bff" },
      font: {
        type: String,
        enum: ["bricolage", "instrument", "serif"],
        default: "bricolage",
      },
    },
    headline: { type: String, default: "" },
    tagline: { type: String, default: "" },
    highlights: { type: [String], default: [] },
    sections: { type: [landingSectionSchema], default: [] },
  },
  { _id: false }
);

const formFieldSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    type: {
      type: String,
      enum: [
        "short_text",
        "long_text",
        "email",
        "phone",
        "number",
        "dropdown",
        "radio",
        "checkbox",
        "date",
      ],
      required: true,
    },
    required: { type: Boolean, default: false },
    options: { type: [String], default: [] },
    validation: {
      minLength: { type: Number },
      maxLength: { type: Number },
      min: { type: Number },
      max: { type: Number },
    },
    order: { type: Number, required: true },
  },
  { _id: false }
);

const ticketCategorySchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    sold: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const eventSchema = new Schema<IEvent>(
  {
    orgId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    category: { type: String, default: "General", trim: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    mode: {
      type: String,
      enum: ["online", "offline"],
      required: true,
    },
    venue: { type: String, default: "", trim: true },
    organizer: { type: String, required: true, trim: true },
    contactEmail: { type: String, required: true, trim: true },
    contactPhone: { type: String, required: true, trim: true },
    banner: { type: String, default: "" },
    logo: { type: String, default: "" },
    status: {
      type: String,
      enum: ["draft", "published", "closed"],
      default: "draft",
    },
    maxRegistrations: { type: Number, required: true, min: 1 },
    regStart: { type: Date, required: true },
    regEnd: { type: Date, required: true },
    totalRegistered: { type: Number, default: 0, min: 0 },
    landingPage: {
      type: landingPageSchema,
      default: () => ({
        template: "classic",
        theme: { primaryColor: "#2f4bff", font: "bricolage" },
        headline: "",
        tagline: "",
        highlights: [],
        sections: [],
      }),
    },
    formFields: { type: [formFieldSchema], default: [] },
    ticketCategories: { type: [ticketCategorySchema], default: [] },
  },
  { timestamps: true }
);

export const Event: Model<IEvent> =
  mongoose.models.Event || mongoose.model<IEvent>("Event", eventSchema);
