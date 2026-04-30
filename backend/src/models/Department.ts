import mongoose, { Schema, Document } from "mongoose";

export interface IDepartment extends Document {
  name: string;
  code: string;
  description?: string;
  hod?: mongoose.Types.ObjectId;
  establishedYear?: number;
  isActive: boolean;
}

const departmentSchema = new Schema<IDepartment>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String },
    hod: { type: Schema.Types.ObjectId, ref: "Faculty" },
    establishedYear: { type: Number },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

departmentSchema.index({ code: 1 });

export default mongoose.model<IDepartment>("Department", departmentSchema);
