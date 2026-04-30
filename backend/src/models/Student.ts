import mongoose, { Schema, Document } from "mongoose";

export interface IStudent extends Document {
  user: mongoose.Types.ObjectId;
  enrollmentNumber: string;
  department: mongoose.Types.ObjectId;
  currentSemester: number;
  batch: string;
  admissionDate: Date;
  dateOfBirth: Date;
  gender: string;
  bloodGroup?: string;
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
  parentUser?: mongoose.Types.ObjectId;
  previousEducation?: {
    institution: string;
    board: string;
    percentage: number;
    yearOfPassing: number;
  };
  documents?: { name: string; url: string }[];
  isActive: boolean;
}

const studentSchema = new Schema<IStudent>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    enrollmentNumber: { type: String, required: true, unique: true },
    department: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    currentSemester: { type: Number, required: true, min: 1, max: 8 },
    batch: { type: String, required: true },
    admissionDate: { type: Date, required: true },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, required: true, enum: ["male", "female", "other"] },
    bloodGroup: { type: String, enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] },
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
    parentUser: { type: Schema.Types.ObjectId, ref: "User" },
    previousEducation: {
      institution: { type: String },
      board: { type: String },
      percentage: { type: Number },
      yearOfPassing: { type: Number },
    },
    documents: [{ name: String, url: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

studentSchema.index({ enrollmentNumber: 1 });
studentSchema.index({ department: 1 });
studentSchema.index({ batch: 1 });

export default mongoose.model<IStudent>("Student", studentSchema);
