import mongoose, { Schema, Document } from "mongoose";

export interface IExam extends Document {
  name: string;
  course: mongoose.Types.ObjectId;
  department: mongoose.Types.ObjectId;
  semester: number;
  type: "internal" | "midterm" | "final" | "practical" | "assignment" | "quiz";
  totalMarks: number;
  passingMarks: number;
  date: Date;
  startTime: string;
  endTime: string;
  room?: string;
  isPublished: boolean;
}

export interface IExamResult extends Document {
  exam: mongoose.Types.ObjectId;
  student: mongoose.Types.ObjectId;
  marksObtained: number;
  grade?: string;
  remarks?: string;
  isPublished: boolean;
}

const examSchema = new Schema<IExam>(
  {
    name: { type: String, required: true },
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    department: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    semester: { type: Number, required: true, min: 1, max: 8 },
    type: {
      type: String,
      required: true,
      enum: ["internal", "midterm", "final", "practical", "assignment", "quiz"],
    },
    totalMarks: { type: Number, required: true },
    passingMarks: { type: Number, required: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    room: { type: String },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const examResultSchema = new Schema<IExamResult>(
  {
    exam: { type: Schema.Types.ObjectId, ref: "Exam", required: true },
    student: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    marksObtained: { type: Number, required: true, min: 0 },
    grade: { type: String },
    remarks: { type: String },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

examSchema.index({ course: 1, type: 1 });
examResultSchema.index({ exam: 1, student: 1 }, { unique: true });

export const Exam = mongoose.model<IExam>("Exam", examSchema);
export const ExamResult = mongoose.model<IExamResult>("ExamResult", examResultSchema);
