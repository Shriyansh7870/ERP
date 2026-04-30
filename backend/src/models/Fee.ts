import mongoose, { Schema, Document } from "mongoose";

export interface IFeeStructure extends Document {
  name: string;
  department: mongoose.Types.ObjectId;
  semester: number;
  academicYear: string;
  components: {
    name: string;
    amount: number;
  }[];
  totalAmount: number;
  dueDate: Date;
  isActive: boolean;
}

export interface IFeePayment extends Document {
  student: mongoose.Types.ObjectId;
  feeStructure: mongoose.Types.ObjectId;
  amountPaid: number;
  totalAmount: number;
  balanceAmount: number;
  status: "pending" | "paid" | "partial" | "overdue" | "waived";
  paymentMethod?: "cash" | "online" | "cheque" | "bank_transfer";
  transactionId?: string;
  paymentDate?: Date;
  receiptNumber?: string;
  remarks?: string;
}

const feeStructureSchema = new Schema<IFeeStructure>(
  {
    name: { type: String, required: true },
    department: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    semester: { type: Number, required: true, min: 1, max: 8 },
    academicYear: { type: String, required: true },
    components: [
      {
        name: { type: String, required: true },
        amount: { type: Number, required: true },
      },
    ],
    totalAmount: { type: Number, required: true },
    dueDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const feePaymentSchema = new Schema<IFeePayment>(
  {
    student: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    feeStructure: { type: Schema.Types.ObjectId, ref: "FeeStructure", required: true },
    amountPaid: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    balanceAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "paid", "partial", "overdue", "waived"],
      default: "pending",
    },
    paymentMethod: { type: String, enum: ["cash", "online", "cheque", "bank_transfer"] },
    transactionId: { type: String },
    paymentDate: { type: Date },
    receiptNumber: { type: String, unique: true, sparse: true },
    remarks: { type: String },
  },
  { timestamps: true }
);

feeStructureSchema.index({ department: 1, semester: 1, academicYear: 1 });
feePaymentSchema.index({ student: 1, feeStructure: 1 });
feePaymentSchema.index({ status: 1 });

export const FeeStructure = mongoose.model<IFeeStructure>("FeeStructure", feeStructureSchema);
export const FeePayment = mongoose.model<IFeePayment>("FeePayment", feePaymentSchema);
