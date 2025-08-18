 "use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useUser, SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";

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
  const { user } = useUser();
  const userId = user?.id || null;

  const [event, setEvent] = useState<EventData | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);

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

  if (loading) return <p className="text-center mt-20">Loading...</p>;
  if (!event) return <p className="text-center mt-20 text-red-500">Event not found</p>;

  const fallbackImage = "/default-event.jpg";

  // Handler when user clicks a seat
  const onSeatClick = (seat: Seat) => {
    if (seat.status !== "available") return; // only selectable if available
    setSelectedSeat(seat.number === selectedSeat ? null : seat.number); // toggle selection
  };

  return (
    <section className="max-w-5xl mx-auto px-4 py-8">
      {/* Event Banner */}
      <div className="relative rounded-lg overflow-hidden shadow-lg">
        <img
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
            <p className="mt-2 text-sm">Total Seats: <strong>{event.totalSeats}</strong></p>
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
            <div className="flex items-center gap-1">
              <span className="w-4 h-4 border-2 border-indigo-600 rounded-sm"></span> Selected
            </div>
          </div>

          {/* Seat Map */}
          <div className="mt-6 overflow-x-auto border rounded-lg p-4 bg-white shadow-sm">
            <div
              className="grid gap-2"
              style={{
                gridTemplateColumns: `repeat(auto-fill, minmax(40px, 1fr))`,
                maxWidth: "100%",
              }}
            >
              {seats.map((s) => {
                const isSelected = s.number === selectedSeat;
                return (
                  <button
                    key={s.number}
                    onClick={() => onSeatClick(s)}
                    disabled={s.status !== "available"}
                    className={`rounded-md text-xs h-10 flex items-center justify-center font-medium transition-transform
                      ${
                        s.status === "available"
                          ? `cursor-pointer ${
                              isSelected
                                ? "bg-indigo-600 text-white scale-110"
                                : "bg-green-400 text-white hover:bg-green-500"
                            }`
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
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Ticket Purchase */}
        <aside className="bg-white rounded-lg shadow-md p-6 h-fit flex flex-col justify-between">
          <div>
            <p className="text-sm text-gray-500">Price</p>
            <p className="text-3xl font-bold text-indigo-600 mb-6">
              ₦{event.price?.toLocaleString()}
            </p>
          </div>

          <SignedIn>
            <button
              disabled={selectedSeat === null}
              className={`w-full px-4 py-2 rounded-md text-white transition-colors
                ${
                  selectedSeat !== null
                    ? "bg-indigo-600 hover:bg-indigo-700 cursor-pointer"
                    : "bg-indigo-600 opacity-50 cursor-not-allowed"
                }
              `}
              onClick={() => alert(`You selected seat ${selectedSeat}. Proceed to payment.`)}
              type="button"
            >
              {selectedSeat !== null ? "Buy Ticket" : "Select a seat to buy"}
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
