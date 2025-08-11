// src/app/api/confirm-payment/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/app/lib/connectMongo";
import Reservation from "@/app/models/Reservation"

export async function POST(req: Request) {
  const { reservationId } = await req.json();
  if (!reservationId) return NextResponse.json({ error: "Missing reservationId" }, { status: 400 });

  await connectDB();
  const reservation = await Reservation.findById(reservationId);
  if (!reservation) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // ensure reservation still valid
  if (reservation.status === "paid") return NextResponse.json({ message: "Already paid" });
  if (reservation.expiresAt && new Date(reservation.expiresAt) < new Date()) {
    reservation.status = "expired";
    await reservation.save();
    return NextResponse.json({ error: "Reservation expired" }, { status: 410 });
  }

  reservation.status = "paid";
  reservation.expiresAt = null;
  await reservation.save();

  return NextResponse.json({ reservation });
}
