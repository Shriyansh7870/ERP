import mongoose, { Schema, Document } from "mongoose";

export interface ITimetable extends Document {
  department: mongoose.Types.ObjectId;
  semester: number;
  academicYear: string;
  slots: {
    day: string;
    startTime: string;
    endTime: string;
    course: mongoose.Types.ObjectId;
    faculty: mongoose.Types.ObjectId;
    room: string;
    type: "lecture" | "lab" | "tutorial";
  }[];
  isActive: boolean;
}

const timetableSchema = new Schema<ITimetable>(
  {
    department: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    semester: { type: Number, required: true, min: 1, max: 8 },
    academicYear: { type: String, required: true },
    slots: [
      {
        day: {
          type: String,
          required: true,
          enum: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"],
        },
        startTime: { type: String, required: true },
        endTime: { type: String, required: true },
        course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
        faculty: { type: Schema.Types.ObjectId, ref: "Faculty", required: true },
        room: { type: String, required: true },
        type: { type: String, enum: ["lecture", "lab", "tutorial"], default: "lecture" },
      },
    ],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

timetableSchema.index({ department: 1, semester: 1, academicYear: 1 }, { unique: true });

export default mongoose.model<ITimetable>("Timetable", timetableSchema);
