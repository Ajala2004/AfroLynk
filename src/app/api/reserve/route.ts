// src/app/api/reserve/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/app/lib/connectMongo";
import Reservation from "@/app/models/Reservation"
 import Event from "@/app/models/Event";
import { auth } from "@clerk/nextjs";

export async function POST(req: Request) {
  await connectDB();

  // Clerk server-side auth; returns { userId } when cookie is present and valid
  const { userId } = auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { eventId, seatNumber } = body;
  if (!eventId || typeof seatNumber !== "number") {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const ev = await Event.findById(eventId);
  if (!ev) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  if (seatNumber < 1 || seatNumber > (ev.totalSeats || 0)) {
    return NextResponse.json({ error: "Invalid seat number" }, { status: 400 });
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour

  // Atomic upsert: only create/update if no non-expired reserved or paid exists
  // Filter: no existing doc OR existing is expired OR existing status = expired
  const filter = {
    eventId,
    seatNumber,
    $or: [
      { _id: { $exists: false } }, // none exists (upsert will create)
      { status: "expired" },
      { status: "reserved", expiresAt: { $lte: now } }, // reserved but expired
    ],
  };

  const update = {
    eventId,
    seatNumber,
    reservedBy: userId,
    status: "reserved",
    expiresAt,
    updatedAt: new Date(),
  };

  try {
    const resv = await Reservation.findOneAndUpdate(filter, update, { new: true, upsert: true });

    if (!resv) {
      // insert did not happen because someone else held or paid
      return NextResponse.json({ error: "Seat is already taken" }, { status: 409 });
    }

    // Emit socket event to clients (use global http server io set up in pages/api/socketio.ts)
    // On App Router API route we can't access res.socket.server; instead broadcast via global.io if set.
    // We rely on pages/api/socketio to initialize global.io.
    try {
      // @ts-ignore
      const io = (global as any).io;
      if (io) {
        io.to(String(eventId)).emit("seatUpdate", { eventId, seatNumber, status: "reserved", reservedBy: userId, expiresAt });
      }
    } catch (e) {
      console.warn("Socket broadcast failed", e);
    }

    return NextResponse.json({ reservation: resv });
  } catch (err: any) {
    console.error("reserve error", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
