import mongoose, { Schema, Document } from "mongoose";

export interface INotice extends Document {
  title: string;
  content: string;
  author: mongoose.Types.ObjectId;
  department?: mongoose.Types.ObjectId;
  targetAudience: ("all" | "students" | "faculty" | "staff" | "parents")[];
  priority: "low" | "medium" | "high" | "urgent";
  attachments?: { name: string; url: string }[];
  expiryDate?: Date;
  isPublished: boolean;
}

const noticeSchema = new Schema<INotice>(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    department: { type: Schema.Types.ObjectId, ref: "Department" },
    targetAudience: [
      {
        type: String,
        enum: ["all", "students", "faculty", "staff", "parents"],
        default: "all",
      },
    ],
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    attachments: [{ name: String, url: String }],
    expiryDate: { type: Date },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

noticeSchema.index({ isPublished: 1, createdAt: -1 });
noticeSchema.index({ department: 1 });

export default mongoose.model<INotice>("Notice", noticeSchema);
