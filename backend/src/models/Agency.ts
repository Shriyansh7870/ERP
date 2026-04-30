import mongoose, { Schema, Document } from "mongoose";
import { AGENCY_TYPES, AGENCY_STATUS, AgencyTypeT, AgencyStatusType } from "../config/constants";

export interface IAgency extends Document {
  name: string;
  code: string;
  type: AgencyTypeT;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
  };
  commissionRate: number;
  agreementDate?: Date;
  agreementExpiry?: Date;
  description?: string;
  website?: string;
  status: AgencyStatusType;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const agencySchema = new Schema<IAgency>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true, uppercase: true },
    type: {
      type: String,
      enum: AGENCY_TYPES,
      required: true,
      default: "agency",
    },
    contactPerson: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    address: {
      street: { type: String },
      city: { type: String },
      state: { type: String },
      pincode: { type: String },
      country: { type: String, default: "India" },
    },
    commissionRate: { type: Number, default: 0, min: 0, max: 100 },
    agreementDate: { type: Date },
    agreementExpiry: { type: Date },
    description: { type: String },
    website: { type: String, trim: true },
    status: {
      type: String,
      enum: AGENCY_STATUS,
      default: "active",
    },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

agencySchema.index({ status: 1 });
agencySchema.index({ type: 1 });
agencySchema.index({ name: "text", contactPerson: "text" });

export default mongoose.model<IAgency>("Agency", agencySchema);
