import mongoose, { Schema, Document } from "mongoose";

export interface ILeave extends Document {
  applicant: mongoose.Types.ObjectId;
  applicantModel: "Faculty" | "Student";
  leaveType: "casual" | "sick" | "earned" | "maternity" | "study" | "other";
  startDate: Date;
  endDate: Date;
  totalDays: number;
  reason: string;
  status: "pending" | "approved" | "rejected" | "cancelled";
  approvedBy?: mongoose.Types.ObjectId;
  approvalRemarks?: string;
  attachments?: { name: string; url: string }[];
}

const leaveSchema = new Schema<ILeave>(
  {
    applicant: { type: Schema.Types.ObjectId, required: true, refPath: "applicantModel" },
    applicantModel: { type: String, required: true, enum: ["Faculty", "Student"] },
    leaveType: {
      type: String,
      required: true,
      enum: ["casual", "sick", "earned", "maternity", "study", "other"],
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    totalDays: { type: Number, required: true },
    reason: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      default: "pending",
    },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    approvalRemarks: { type: String },
    attachments: [{ name: String, url: String }],
  },
  { timestamps: true }
);

leaveSchema.index({ applicant: 1, status: 1 });
leaveSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model<ILeave>("Leave", leaveSchema);
