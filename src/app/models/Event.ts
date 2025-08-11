import mongoose, { Schema, Document } from "mongoose";

export interface IEvent extends Document {
  name: string;
  description: string;
  date: Date;
  venue: string;
  price: number;
  imageUrl: string;
  totalSeats: number;
}

const EventSchema = new Schema<IEvent>({
  name: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: Date, required: true },
  venue: { type: String, required: true },
  price: { type: Number, required: true },
  imageUrl: { type: String, required: true },
  totalSeats: { type: Number, default: 0 },
});

export default mongoose.models.Event || mongoose.model<IEvent>("Event", EventSchema);
