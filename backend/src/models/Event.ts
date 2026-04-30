import mongoose, { Schema, Document } from "mongoose";

export type EventType =
  | "cultural"
  | "sports"
  | "academic"
  | "technical"
  | "workshop"
  | "seminar"
  | "fest"
  | "other";

export type EventStatus = "upcoming" | "ongoing" | "completed" | "cancelled";

export interface IEventRegistration {
  user: mongoose.Types.ObjectId;
  registeredAt: Date;
}

export interface IEvent extends Document {
  title: string;
  description?: string;
  type: EventType;
  organizer: string;
  department?: mongoose.Types.ObjectId;
  startDate: Date;
  endDate: Date;
  venue: string;
  registrationRequired: boolean;
  registrationDeadline?: Date;
  maxParticipants?: number;
  fee?: number;
  bannerUrl?: string;
  status: EventStatus;
  registrations: IEventRegistration[];
  createdBy?: mongoose.Types.ObjectId;
}

const eventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true },
    description: { type: String },
    type: {
      type: String,
      enum: ["cultural", "sports", "academic", "technical", "workshop", "seminar", "fest", "other"],
      required: true,
      default: "other",
    },
    organizer: { type: String, required: true },
    department: { type: Schema.Types.ObjectId, ref: "Department" },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    venue: { type: String, required: true },
    registrationRequired: { type: Boolean, default: false },
    registrationDeadline: { type: Date },
    maxParticipants: { type: Number },
    fee: { type: Number, default: 0 },
    bannerUrl: { type: String },
    status: {
      type: String,
      enum: ["upcoming", "ongoing", "completed", "cancelled"],
      default: "upcoming",
    },
    registrations: [
      {
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        registeredAt: { type: Date, default: Date.now },
      },
    ],
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

eventSchema.index({ startDate: 1 });
eventSchema.index({ status: 1 });
eventSchema.index({ type: 1 });

export default mongoose.model<IEvent>("Event", eventSchema);
