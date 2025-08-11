// // import { NextResponse } from "next/server";

// // const events = [
// //   {
// //     _id: "evt001",
// //     name: "Summer Music Festival",
// //     description:
// //       "Enjoy live music, food trucks, and great vibes all weekend long!",
// //     date: "2025-09-15T18:00:00Z",
// //     venue: "Lagos Arena",
// //     price: 5000,
// //     imageUrl:
// //       "https://images.unsplash.com/photo-1504805572947-34fad45aed93?auto=format&fit=crop&w=800&q=80",
// //   },
// //   {
// //     _id: "evt002",
// //     name: "Tech Conference 2025",
// //     description:
// //       "Join the biggest minds in tech for 3 days of workshops and networking.",
// //     date: "2025-10-05T09:00:00Z",
// //     venue: "Abuja Convention Center",
// //     price: 15000,
// //     imageUrl:
// //       "https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=800&q=80",
// //   },
// // ];

// // export async function GET() {
// //   return NextResponse.json({ events });
// // }

// import { NextResponse } from "next/server";

// const demoEvents = [
//   {
//     _id: "e1",
//     name: "Frosh Live: Tech Talks",
//     description: "A day of talks from devs and founders.",
//     date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
//     venue: "Lagos Conference Hall",
//     price: 2500,
//     imageUrl: "https://images.unsplash.com/photo-1542702883-2d3f3f7b3c7d",
//   },
//   {
//     _id: "e2",
//     name: "Music & Coffee Night",
//     description: "Acoustic night with local artists.",
//     date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString(),
//     venue: "Blue Lounge",
//     price: 1500,
//     imageUrl: "https://images.unsplash.com/photo-1506157786151-b8491531f063",
//   },
// ];

// export async function GET() {
//   return NextResponse.json({ events: demoEvents });
// }
import { NextResponse } from "next/server";
import { connectDB } from "@/app/lib/connectMongo";
import Event from "@/app/models/Event";

// GET all events
export async function GET() {
  await connectDB();
  const events = await Event.find();
  return NextResponse.json({ events });
}

// POST new event 
export async function POST(request: Request) {
  try {
    const data = await request.json();
    await connectDB();
    const newEvent = await Event.create(data);
    return NextResponse.json({ event: newEvent }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create event" }, { status: 500 });
  }
}
