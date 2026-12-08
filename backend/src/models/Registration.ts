import mongoose, { Document, Model, Schema, Types } from "mongoose";
import { AnswerValue } from "../types";

export interface IRegistration extends Document {
  eventId: Types.ObjectId;
  registrationId: string;
  ticketCategoryId: string;
  participantEmail?: string;
  answers: Record<string, AnswerValue>;
  createdAt: Date;
}

const registrationSchema = new Schema<IRegistration>({
  eventId: {
    type: Schema.Types.ObjectId,
    ref: "Event",
    required: true,
  },
  registrationId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  ticketCategoryId: {
    type: String,
    required: true,
  },
  participantEmail: {
    type: String,
    lowercase: true,
    trim: true,
  },
  answers: {
    type: Schema.Types.Mixed,
    default: {},
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Supports fast per-event participant queries ordered by newest registration.
registrationSchema.index({ eventId: 1, createdAt: -1 });

// Enforces one registration per email per event when participantEmail is stored.
registrationSchema.index(
  { eventId: 1, participantEmail: 1 },
  {
    unique: true,
    partialFilterExpression: { participantEmail: { $type: "string" } },
  }
);

export const Registration: Model<IRegistration> =
  mongoose.models.Registration ||
  mongoose.model<IRegistration>("Registration", registrationSchema);
