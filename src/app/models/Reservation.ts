// src/models/Reservation.ts
import mongoose, { Schema, Document } from "mongoose";

export interface IReservation extends Document {
  eventId: mongoose.Types.ObjectId;
  seatNumber: number;
  reservedBy: string; // userId
  status: "reserved" | "paid" | "expired";
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ReservationSchema = new Schema<IReservation>({
  eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true },
  seatNumber: { type: Number, required: true },
  reservedBy: { type: String, required: true },
  status: { type: String, enum: ["reserved", "paid", "expired"], default: "reserved" },
  expiresAt: { type: Date, required: true, index: true },
}, { timestamps: true });

// TTL index: remove document when expiresAt <= now (expireAfterSeconds: 0)
ReservationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// compound index for faster lookups
ReservationSchema.index({ eventId: 1, seatNumber: 1 });

export default mongoose.models.Reservation || mongoose.model<IReservation>("Reservation", ReservationSchema);
