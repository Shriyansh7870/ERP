import mongoose, { Schema, Document } from "mongoose";
import { INQUIRY_STATUSES, INQUIRY_SOURCES, InquiryStatusType, InquirySourceType } from "../config/constants";

export interface IFollowUp {
  date: Date;
  note: string;
  by?: mongoose.Types.ObjectId;
  nextFollowUp?: Date;
}

export interface IInquiry extends Document {
  inquiryNumber: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  source: InquirySourceType;
  agency?: mongoose.Types.ObjectId;
  referredBy?: mongoose.Types.ObjectId;
  referrerName?: string;
  programInterest?: mongoose.Types.ObjectId;
  academicYear?: string;
  notes?: string;
  status: InquiryStatusType;
  followUps: IFollowUp[];
  assignedTo?: mongoose.Types.ObjectId;
  convertedToAdmission?: mongoose.Types.ObjectId;
  closedReason?: string;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const followUpSchema = new Schema<IFollowUp>(
  {
    date: { type: Date, default: Date.now },
    note: { type: String, required: true },
    by: { type: Schema.Types.ObjectId, ref: "User" },
    nextFollowUp: { type: Date },
  },
  { _id: true }
);

const inquirySchema = new Schema<IInquiry>(
  {
    inquiryNumber: { type: String, required: true, unique: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    source: {
      type: String,
      enum: INQUIRY_SOURCES,
      required: true,
      default: "walkin",
    },
    agency: { type: Schema.Types.ObjectId, ref: "Agency" },
    referredBy: { type: Schema.Types.ObjectId, ref: "User" },
    referrerName: { type: String, trim: true },
    programInterest: { type: Schema.Types.ObjectId, ref: "Department" },
    academicYear: { type: String },
    notes: { type: String },
    status: {
      type: String,
      enum: INQUIRY_STATUSES,
      default: "new",
    },
    followUps: [followUpSchema],
    assignedTo: { type: Schema.Types.ObjectId, ref: "User" },
    convertedToAdmission: { type: Schema.Types.ObjectId, ref: "Admission" },
    closedReason: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

inquirySchema.index({ status: 1 });
inquirySchema.index({ source: 1 });
inquirySchema.index({ agency: 1 });
inquirySchema.index({ assignedTo: 1 });
inquirySchema.index({ createdAt: -1 });

export default mongoose.model<IInquiry>("Inquiry", inquirySchema);
