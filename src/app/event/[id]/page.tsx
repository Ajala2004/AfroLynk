"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useUser, SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";
import { io, Socket } from "socket.io-client";
import Image from "next/image";

type Seat = {
  number: number;
  status: "available" | "reserved" | "paid";
  expiresAt?: string | null;
  reservedBy?: string | null;
};

type EventData = {
  _id: string;
  name: string;
  description: string;
  date: string;
  venue: string;
  price: number;
  imageUrl?: string;
  totalSeats: number;
};

export default function EventDetails() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { user, isSignedIn } = useUser();
  const userId = user?.id || null;

  const [event, setEvent] = useState<EventData | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [loading, setLoading] = useState(true);
  const [reserving, setReserving] = useState(false);
  const [buying, setBuying] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/events/${id}`);
    const data = await res.json();
    setEvent(data.event || null);
    setSeats(data.seats || []);
    setLoading(false);
  }

  useEffect(() => {
    if (!id) return;
    load();
  }, [id]);

  useEffect(() => {
    if (!id) return;
    const socket = io(undefined as any, { path: "/api/socketio" });
    socketRef.current = socket;
    socket.on("connect", () => socket.emit("joinEvent", { eventId: id }));

    socket.on("seatUpdate", (update: any) => {
      if (update.eventId !== id) return;
      setSeats(prev =>
        prev.map(s =>
          s.number === update.seatNumber
            ? { ...s, status: update.status, reservedBy: update.reservedBy || null, expiresAt: update.expiresAt || null }
            : s
        )
      );
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [id]);

  const reserveSeat = async (seatNumber: number) => {
    if (!isSignedIn) return router.push("/sign-in");

    setReserving(true);
    try {
      const res = await fetch("/api/reserve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: id, seatNumber }),
      });

      if (res.status === 401) {
        router.push("/sign-in");
        return;
      }

      if (res.status === 409) {
        alert("Seat already taken. Refreshing...");
        await load();
        return;
      }

      // Check if response has content-type JSON before parsing
      const contentType = res.headers.get("content-type") || "";
      let data = null;
      if (contentType.includes("application/json")) {
        try {
          data = await res.json();
        } catch (err) {
          console.error("Failed to parse JSON:", err);
          alert("Unexpected server response");
          return;
        }
      } else {
        const text = await res.text();
        console.error("Server returned non-JSON response:", text);
        alert("Unexpected server response");
        return;
      }

      if (data?.reservation) {
        setSeats((prev) =>
          prev.map((s) =>
            s.number === seatNumber
              ? { ...s, status: "reserved", reservedBy: userId, expiresAt: data.reservation.expiresAt }
              : s
          )
        );
      } else {
        alert(data?.error || "Could not reserve seat");
      }
    } catch (err) {
      console.error(err);
      alert("Server error");
    } finally {
      setReserving(false);
    }
  };


  const buyTicket = async () => {
    setBuying(true);
    try {
      const res = await fetch("/api/confirm-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: id }),
      });

      const data = await res.json();
      if (res.ok) {
        alert("Payment successful!");
        await load();
      } else {
        alert(data.error || "Payment failed");
      }
    } catch (err) {
      console.error(err);
      alert("Error processing payment");
    } finally {
      setBuying(false);
    }
  };

  if (loading) return <p className="text-center mt-20">Loading...</p>;
  if (!event) return <p className="text-center mt-20 text-red-500">Event not found</p>;

  const hasReservedSeat = seats.some(s => s.reservedBy === userId && s.status === "reserved");
  const fallbackImage = "/default-event.jpg"; // You can add a placeholder image in public folder

  return (
    <section className="max-w-5xl mx-auto px-4 py-8">
      {/* Event Banner */}
      <div className="relative rounded-lg overflow-hidden shadow-lg">
        <Image
          src={event.imageUrl || fallbackImage}
          alt={event.name}
          width={800}
          height={288}
          className="rounded-lg object-cover"
        />
        <div className="absolute inset-0 bg-black bg-opacity-40 flex items-end p-6 text-white">
          <div>
            <h1 className="text-3xl font-bold">{event.name}</h1>
            <p className="text-sm opacity-90">
              {new Date(event.date).toLocaleString()} • {event.venue}
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mt-8 grid lg:grid-cols-3 gap-8">
        {/* Left: Details & Seats */}
        <div className="lg:col-span-2">
          <p className="text-gray-700">{event.description}</p>

          {/* Seat Legend */}
          <div className="flex gap-4 mt-6 text-sm">
            <div className="flex items-center gap-1">
              <span className="w-4 h-4 bg-green-400 rounded-sm"></span> Available
            </div>
            <div className="flex items-center gap-1">
              <span className="w-4 h-4 bg-yellow-400 rounded-sm"></span> Reserved
            </div>
            <div className="flex items-center gap-1">
              <span className="w-4 h-4 bg-gray-400 rounded-sm"></span> Paid
            </div>
          </div>

          {/* Seat Map */}
          <div className="mt-6 overflow-x-auto border rounded-lg p-4 bg-white shadow-sm">
            <div
              className={`grid gap-2`}
              style={{
                gridTemplateColumns: `repeat(auto-fill, minmax(40px, 1fr))`,
                maxWidth: "100%",
              }}
            >
              {seats.map(s => (
                <button
                  key={s.number}
                  onClick={() => s.status === "available" && reserveSeat(s.number)}
                  disabled={s.status !== "available" || reserving}
                  className={`rounded-md text-xs h-10 flex items-center justify-center font-medium transition-transform
                    ${s.status === "available"
                      ? "bg-green-400 hover:bg-green-500 hover:scale-105 text-white"
                      : s.status === "reserved"
                        ? "bg-yellow-400 cursor-not-allowed text-black"
                        : "bg-gray-400 cursor-not-allowed text-white"
                    }`}
                  title={
                    s.status === "reserved"
                      ? `Reserved until ${s.expiresAt}`
                      : s.status === "paid"
                        ? "Already booked"
                        : "Available"
                  }
                >
                  {s.number}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Ticket Purchase */}
        <aside className="bg-white rounded-lg shadow-md p-6 h-fit">
          <p className="text-sm text-gray-500">Price</p>
          <p className="text-3xl font-bold text-indigo-600 mb-6">
            ₦{event.price?.toLocaleString()}
          </p>

          <SignedIn>
            <button
              onClick={buyTicket}
              disabled={!hasReservedSeat || buying}
              className="w-full px-4 py-2 rounded-md bg-indigo-600 text-white disabled:opacity-50"
            >
              {buying ? "Processing..." : "Buy Ticket"}
            </button>
          </SignedIn>

          <SignedOut>
            <SignInButton mode="redirect">
              <button className="w-full px-4 py-2 rounded-md bg-indigo-600 text-white">
                Sign in to Buy
              </button>
            </SignInButton>
          </SignedOut>
        </aside>
      </div>
    </section>
  );
}
