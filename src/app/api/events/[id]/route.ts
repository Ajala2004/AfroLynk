
// import { NextResponse } from "next/server";
// import { connectDB } from "@/app/lib/connectMongo";
// import Reservation from "@/app/models/Reservation"
//  import Event from "@/app/models/Event";

// export async function GET(_req: Request, { params }: { params: { id: string } }) {
//   await connectDB();
//   const event = await Event.findById(params.id).lean();
//   if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });

//   const now = new Date();
//   const reservations = await Reservation.find({ eventId: event._id, status: { $in: ["reserved", "paid"] } }).lean();

//   const seats = [];
//   for (let i = 1; i <= (event.totalSeats || 0); i++) {
//     const r = reservations.find((x) => x.seatNumber === i);
//     if (!r) {
//       seats.push({ number: i, status: "available" });
//       continue;
//     }

//     if (r.status === "paid") {
//       seats.push({ number: i, status: "paid", reservedBy: r.reservedBy });
//       continue;
//     }

//     // r.status === "reserved"
//     if (r.expiresAt && new Date(r.expiresAt) > now) {
//       seats.push({ number: i, status: "reserved", reservedBy: r.reservedBy, expiresAt: r.expiresAt });
//     } else {
//       // expired -> treat as available
//       seats.push({ number: i, status: "available" });
//     }
//   }

//   return NextResponse.json({ event, seats });
// }
import { NextResponse } from "next/server";
import { connectDB } from "@/app/lib/connectMongo";
import Reservation from "@/app/models/Reservation";
import Event from "@/app/models/Event";
import { auth } from "@clerk/nextjs";

export async function POST(req: Request) {
  await connectDB();

  const { userId } = auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { eventId, seatNumber } = body;
  if (!eventId || typeof seatNumber !== "number") {
    return NextResponse.json({ error: "Missing or invalid fields" }, { status: 400 });
  }

  const ev = await Event.findById(eventId);
  if (!ev) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  if (seatNumber < 1 || seatNumber > ev.totalSeats) {
    return NextResponse.json({ error: "Invalid seat number" }, { status: 400 });
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 60 * 60 * 1000); // reservation expires in 1 hour

  // This filter ensures atomicity: reserve only if no active reservation or payment exists for this seat
  const filter = {
    eventId,
    seatNumber,
    $or: [
      { status: "expired" },
      { status: "reserved", expiresAt: { $lte: now } }, // expired reservation
      { status: { $exists: false } }, // no reservation exists yet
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
    const reservation = await Reservation.findOneAndUpdate(filter, update, { new: true, upsert: true });

    if (!reservation) {
      // Someone else holds the seat reserved or paid currently
      return NextResponse.json({ error: "Seat is already taken" }, { status: 409 });
    }

    // Broadcast seat update over Socket.IO if you set it up (optional)
    try {
      // @ts-ignore
      const io = (global as any).io;
      if (io) {
        io.to(String(eventId)).emit("seatUpdate", {
          eventId,
          seatNumber,
          status: "reserved",
          reservedBy: userId,
          expiresAt,
        });
      }
    } catch (e) {
      console.warn("Socket broadcast failed", e);
    }

    return NextResponse.json({ reservation });
  } catch (err) {
    console.error("Reservation error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
