 import { NextResponse, NextRequest } from "next/server";
import { connectDB } from "@/app/lib/connectMongo";
import Event from "@/app/models/Event";

export async function GET(request: NextRequest, context: any) {
  const { params } = context; // context.params.id
  try {
    await connectDB();
    const event = await Event.findById(params.id);

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    return NextResponse.json({ event });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch event" }, { status: 500 });
  }
}
