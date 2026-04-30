import mongoose, { Schema, Document } from "mongoose";

export interface ICourse extends Document {
  name: string;
  code: string;
  department: mongoose.Types.ObjectId;
  semester: number;
  credits: number;
  type: "theory" | "practical" | "both";
  description?: string;
  syllabus?: string;
  faculty?: mongoose.Types.ObjectId;
  maxStudents: number;
  isElective: boolean;
  isActive: boolean;
}

const courseSchema = new Schema<ICourse>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    department: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    semester: { type: Number, required: true, min: 1, max: 8 },
    credits: { type: Number, required: true, min: 1 },
    type: { type: String, required: true, enum: ["theory", "practical", "both"] },
    description: { type: String },
    syllabus: { type: String },
    faculty: { type: Schema.Types.ObjectId, ref: "Faculty" },
    maxStudents: { type: Number, default: 60 },
    isElective: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

courseSchema.index({ code: 1 });
courseSchema.index({ department: 1, semester: 1 });

export default mongoose.model<ICourse>("Course", courseSchema);
