import mongoose, { Schema, Document } from "mongoose";

export interface IHostel extends Document {
  name: string;
  type: "boys" | "girls";
  warden: mongoose.Types.ObjectId;
  totalRooms: number;
  address?: string;
  facilities?: string[];
  isActive: boolean;
}

export interface IHostelRoom extends Document {
  hostel: mongoose.Types.ObjectId;
  roomNumber: string;
  floor: number;
  type: "single" | "double" | "triple" | "dormitory";
  capacity: number;
  occupants: mongoose.Types.ObjectId[];
  rentPerMonth: number;
  isAvailable: boolean;
}

const hostelSchema = new Schema<IHostel>(
  {
    name: { type: String, required: true, unique: true },
    type: { type: String, required: true, enum: ["boys", "girls"] },
    warden: { type: Schema.Types.ObjectId, ref: "User" },
    totalRooms: { type: Number, required: true },
    address: { type: String },
    facilities: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const hostelRoomSchema = new Schema<IHostelRoom>(
  {
    hostel: { type: Schema.Types.ObjectId, ref: "Hostel", required: true },
    roomNumber: { type: String, required: true },
    floor: { type: Number, required: true },
    type: { type: String, required: true, enum: ["single", "double", "triple", "dormitory"] },
    capacity: { type: Number, required: true },
    occupants: [{ type: Schema.Types.ObjectId, ref: "Student" }],
    rentPerMonth: { type: Number, required: true },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

hostelRoomSchema.index({ hostel: 1, roomNumber: 1 }, { unique: true });

export const Hostel = mongoose.model<IHostel>("Hostel", hostelSchema);
export const HostelRoom = mongoose.model<IHostelRoom>("HostelRoom", hostelRoomSchema);
