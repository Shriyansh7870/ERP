import mongoose, { Schema, Document } from "mongoose";

export interface IFaculty extends Document {
  user: mongoose.Types.ObjectId;
  employeeId: string;
  department: mongoose.Types.ObjectId;
  designation: string;
  qualification: string;
  specialization?: string;
  experience: number;
  dateOfBirth: Date;
  gender: string;
  bloodGroup?: string;
  joiningDate: Date;
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  salary: number;
  bankDetails?: {
    accountNumber: string;
    bankName: string;
    ifscCode: string;
  };
  documents?: { name: string; url: string }[];
  isActive: boolean;
}

const facultySchema = new Schema<IFaculty>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    employeeId: { type: String, required: true, unique: true },
    department: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    designation: {
      type: String,
      required: true,
      enum: ["professor", "associate_professor", "assistant_professor", "lecturer", "lab_assistant"],
    },
    qualification: { type: String, required: true },
    specialization: { type: String },
    experience: { type: Number, required: true, min: 0 },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, required: true, enum: ["male", "female", "other"] },
    bloodGroup: { type: String, enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] },
    joiningDate: { type: Date, required: true },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      country: { type: String, default: "India" },
    },
    salary: { type: Number, required: true },
    bankDetails: {
      accountNumber: { type: String },
      bankName: { type: String },
      ifscCode: { type: String },
    },
    documents: [{ name: String, url: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

facultySchema.index({ employeeId: 1 });
facultySchema.index({ department: 1 });

export default mongoose.model<IFaculty>("Faculty", facultySchema);
