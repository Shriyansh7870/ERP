import mongoose, { Schema, Document } from "mongoose";

export interface ITransportRoute extends Document {
  routeName: string;
  routeNumber: string;
  stops: { name: string; time: string; order: number }[];
  vehicle: {
    number: string;
    type: "bus" | "van" | "mini_bus";
    capacity: number;
    driverName: string;
    driverPhone: string;
  };
  fare: number;
  isActive: boolean;
}

export interface ITransportAllocation extends Document {
  student: mongoose.Types.ObjectId;
  route: mongoose.Types.ObjectId;
  pickupStop: string;
  dropStop: string;
  academicYear: string;
  isActive: boolean;
}

const transportRouteSchema = new Schema<ITransportRoute>(
  {
    routeName: { type: String, required: true },
    routeNumber: { type: String, required: true, unique: true },
    stops: [
      {
        name: { type: String, required: true },
        time: { type: String, required: true },
        order: { type: Number, required: true },
      },
    ],
    vehicle: {
      number: { type: String, required: true },
      type: { type: String, required: true, enum: ["bus", "van", "mini_bus"] },
      capacity: { type: Number, required: true },
      driverName: { type: String, required: true },
      driverPhone: { type: String, required: true },
    },
    fare: { type: Number, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const transportAllocationSchema = new Schema<ITransportAllocation>(
  {
    student: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    route: { type: Schema.Types.ObjectId, ref: "TransportRoute", required: true },
    pickupStop: { type: String, required: true },
    dropStop: { type: String, required: true },
    academicYear: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

transportAllocationSchema.index({ student: 1, academicYear: 1 });

export const TransportRoute = mongoose.model<ITransportRoute>("TransportRoute", transportRouteSchema);
export const TransportAllocation = mongoose.model<ITransportAllocation>("TransportAllocation", transportAllocationSchema);
