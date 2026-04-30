import mongoose, { Schema, Document } from "mongoose";

export interface IBook extends Document {
  title: string;
  author: string;
  isbn: string;
  publisher?: string;
  edition?: string;
  category: string;
  department?: mongoose.Types.ObjectId;
  totalCopies: number;
  availableCopies: number;
  shelfLocation?: string;
  isActive: boolean;
}

export interface IBookIssue extends Document {
  book: mongoose.Types.ObjectId;
  issuedTo: mongoose.Types.ObjectId;
  issuedToModel: "Student" | "Faculty";
  issuedBy: mongoose.Types.ObjectId;
  issueDate: Date;
  dueDate: Date;
  returnDate?: Date;
  fine?: number;
  status: "issued" | "returned" | "overdue" | "lost";
}

const bookSchema = new Schema<IBook>(
  {
    title: { type: String, required: true },
    author: { type: String, required: true },
    isbn: { type: String, required: true, unique: true },
    publisher: { type: String },
    edition: { type: String },
    category: { type: String, required: true },
    department: { type: Schema.Types.ObjectId, ref: "Department" },
    totalCopies: { type: Number, required: true, min: 0 },
    availableCopies: { type: Number, required: true, min: 0 },
    shelfLocation: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const bookIssueSchema = new Schema<IBookIssue>(
  {
    book: { type: Schema.Types.ObjectId, ref: "Book", required: true },
    issuedTo: { type: Schema.Types.ObjectId, required: true, refPath: "issuedToModel" },
    issuedToModel: { type: String, required: true, enum: ["Student", "Faculty"] },
    issuedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    issueDate: { type: Date, required: true, default: Date.now },
    dueDate: { type: Date, required: true },
    returnDate: { type: Date },
    fine: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["issued", "returned", "overdue", "lost"],
      default: "issued",
    },
  },
  { timestamps: true }
);

bookSchema.index({ isbn: 1 });
bookSchema.index({ title: "text", author: "text" });
bookIssueSchema.index({ issuedTo: 1, status: 1 });

export const Book = mongoose.model<IBook>("Book", bookSchema);
export const BookIssue = mongoose.model<IBookIssue>("BookIssue", bookIssueSchema);
