import mongoose, { Schema, Document } from "mongoose";
import { ADMISSION_SOURCE_CATEGORIES, AdmissionSourceCategoryType } from "../config/constants";

export type AdmissionType = "direct" | "third_party";
export type AdmissionStatus =
  | "applied"
  | "under_review"
  | "accepted"
  | "rejected"
  | "enrolled"
  | "cancelled";

export interface IAdmission extends Document {
  applicationNumber: string;
  admissionType: AdmissionType;
  sourceCategory?: AdmissionSourceCategoryType;
  source?: string;
  referenceId?: string;
  agency?: mongoose.Types.ObjectId;
  referredBy?: mongoose.Types.ObjectId;
  referralCode?: string;
  inquiryId?: mongoose.Types.ObjectId;
  counsellor?: mongoose.Types.ObjectId;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: Date;
  gender: string;
  category?: string;
  department: mongoose.Types.ObjectId;
  academicYear: string;
  batch?: string;
  previousEducation: {
    institution: string;
    board: string;
    percentage: number;
    yearOfPassing: number;
  };
  entranceExam?: {
    name: string;
    score: number;
    rank?: number;
  };
  feeQuoted?: number;
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  guardian: {
    name: string;
    relation: string;
    phone: string;
    email?: string;
    occupation?: string;
  };
  documents?: { name: string; url: string }[];
  status: AdmissionStatus;
  remarks?: string;
  reviewedBy?: mongoose.Types.ObjectId;
  enrolledStudent?: mongoose.Types.ObjectId;
}

const admissionSchema = new Schema<IAdmission>(
  {
    applicationNumber: { type: String, required: true, unique: true },
    admissionType: {
      type: String,
      enum: ["direct", "third_party"],
      required: true,
      default: "direct",
    },
    sourceCategory: {
      type: String,
      enum: ADMISSION_SOURCE_CATEGORIES,
    },
    source: { type: String },
    referenceId: { type: String },
    agency: { type: Schema.Types.ObjectId, ref: "Agency" },
    referredBy: { type: Schema.Types.ObjectId, ref: "User" },
    referralCode: { type: String, trim: true },
    inquiryId: { type: Schema.Types.ObjectId, ref: "Inquiry" },
    counsellor: { type: Schema.Types.ObjectId, ref: "User" },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, required: true, enum: ["male", "female", "other"] },
    category: {
      type: String,
      enum: ["general", "obc", "sc", "st", "ews", "other"],
      default: "general",
    },
    department: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    academicYear: { type: String, required: true },
    batch: { type: String },
    previousEducation: {
      institution: { type: String, required: true },
      board: { type: String, required: true },
      percentage: { type: Number, required: true },
      yearOfPassing: { type: Number, required: true },
    },
    entranceExam: {
      name: { type: String },
      score: { type: Number },
      rank: { type: Number },
    },
    feeQuoted: { type: Number },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      country: { type: String, default: "India" },
    },
    guardian: {
      name: { type: String, required: true },
      relation: { type: String, required: true },
      phone: { type: String, required: true },
      email: { type: String },
      occupation: { type: String },
    },
    documents: [{ name: String, url: String }],
    status: {
      type: String,
      enum: ["applied", "under_review", "accepted", "rejected", "enrolled", "cancelled"],
      default: "applied",
    },
    remarks: { type: String },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    enrolledStudent: { type: Schema.Types.ObjectId, ref: "Student" },
  },
  { timestamps: true }
);

admissionSchema.index({ status: 1 });
admissionSchema.index({ department: 1, academicYear: 1 });
admissionSchema.index({ admissionType: 1 });
admissionSchema.index({ sourceCategory: 1 });
admissionSchema.index({ agency: 1 });
admissionSchema.index({ referredBy: 1 });

const DIRECT_CATEGORIES = new Set([
  "direct",
  "walkin",
  "website",
  "student_referral",
  "alumni_referral",
]);

admissionSchema.pre("save", function (next) {
  if (this.sourceCategory) {
    this.admissionType = DIRECT_CATEGORIES.has(this.sourceCategory) ? "direct" : "third_party";
  }
  next();
});

export default mongoose.model<IAdmission>("Admission", admissionSchema);
