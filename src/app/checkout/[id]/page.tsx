// // app/checkout/[id]/page.tsx
// "use client";

// import { useEffect, useState } from "react";
// import { useParams, useRouter } from "next/navigation";
// import { useUser } from "@clerk/nextjs";

// export default function CheckoutPage() {
//   const params = useParams();
//   const id = params?.id as string;
//   const { isSignedIn, user } = useUser();
//   const router = useRouter();
//   const [eventName, setEventName] = useState<string | null>(null);

//   useEffect(() => {
//     if (!isSignedIn) {
//       router.push("/sign-in");
//       return;
//     }
//     // fetch event for display
//     fetch(`/api/events/${id}`)
//       .then((r) => r.json())
//       .then((d) => setEventName(d.event?.name || null));
//   }, [id, isSignedIn, router]);

//   if (!isSignedIn) return <p className="text-center mt-24">Redirecting to sign in...</p>;

//   return (
//     <section className="max-w-3xl mx-auto px-6 py-12">
//       <h2 className="text-2xl font-semibold mb-4">Checkout</h2>
//       <p className="mb-6">You're buying a ticket for <strong>{eventName}</strong></p>

//       <p className="mb-4">This demo checks authentication only. Replace this with your Stripe/Payment flow.</p>

//       <button
//         className="px-4 py-2 rounded-md bg-green-600 text-white"
//         onClick={() => alert('Pretend payment processed — connect Stripe here.')}
//       >
//         Pay Now
//       </button>
//     </section>
//   );
// }
// src/app/events/[id]/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
  const { user, isSignedIn } = useUser();
  const userId = user?.id || null;
  const router = useRouter();

  const [event, setEvent] = useState<EventData | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [loading, setLoading] = useState(true);
  const [reserving, setReserving] = useState(false);
  const [reservation, setReservation] = useState<any | null>(null); // store reservation doc returned by server
  const [paying, setPaying] = useState(false);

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

  // helper: find if current user holds a valid reservation for this event
  const myReservation = reservation
    ?? seats.find(s => s.reservedBy === userId && s.status === "reserved")
    ?? null;

  // reserve seat
  const handleReserve = async (seatNumber: number) => {
    if (!isSignedIn) {
      router.push("/sign-in");
      return;
    }
    setReserving(true);
    try {
      const res = await fetch("/api/reserve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: id, seatNumber, userId }),
      });

      if (res.status === 409) {
        alert("Seat already taken. Please pick another.");
        await load();
        setReserving(false);
        return;
      }

      const data = await res.json();
      if (data.reservation) {
        setReservation(data.reservation);
        // update seats locally for instant feedback
        setSeats(prev => prev.map(s => s.number === seatNumber ? { ...s, status: "reserved", reservedBy: userId, expiresAt: data.reservation.expiresAt } : s));
      } else {
        alert(data.error || "Could not reserve seat");
      }
    } catch (err) {
      console.error(err);
      alert("Server error");
    } finally {
      setReserving(false);
    }
  };

  // buy ticket (confirm payment) – demo: direct confirm; in production, do payment + webhook
  const handleBuy = async () => {
    if (!isSignedIn) {
      router.push("/sign-in");
      return;
    }

    // require that user has a reservation first
    const myRes = reservation || (await fetchMyReservation());
    if (!myRes) {
      alert("You must reserve a seat before buying.");
      return;
    }

    setPaying(true);
    try {
      // here you'd run real payment (Stripe) — after success call confirm-payment with reservationId
      const res = await fetch("/api/confirm-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reservationId: myRes._id }),
      });
      const data = await res.json();
      if (res.ok) {
        alert("Payment successful — seat confirmed!");
        // refresh seats
        setReservation(null);
        await load();
      } else {
        alert(data.error || "Payment failed");
      }
    } catch (err) {
      console.error(err);
      alert("Payment error");
    } finally {
      setPaying(false);
    }
  };

  // helper: find reservation for this user & event (server-side)
  const fetchMyReservation = async () => {
    // simple approach: re-fetch seats and check reservedBy
    await load();
    const seat = seats.find(s => s.reservedBy === userId && s.status === "reserved");
    return seat ? { _id: `${id}-${seat.number}`, seatNumber: seat.number } : null;
  };

  return (
    <section className="max-w-4xl mx-auto px-6 py-12">
      <img src={event.imageUrl} alt={event.name} className="w-full h-96 object-cover rounded-lg shadow-md mb-8" />

      <div className="flex justify-between items-start gap-6">
        <div className="flex-1">
          <h1 className="text-3xl font-bold mb-3">{event.name}</h1>
          <p className="text-gray-500 mb-4">{new Date(event.date).toLocaleString()} • {event.venue}</p>
          <p className="text-gray-700 leading-relaxed">{event.description}</p>

          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-3">Seats</h2>
            <div className="grid grid-cols-8 gap-2">
              {seats.map((s) => (
                <button
                  key={s.number}
                  onClick={() => s.status === "available" && handleReserve(s.number)}
                  disabled={s.status !== "available" || reserving}
                  className={`p-2 rounded-md text-sm ${
                    s.status === "available" ? "bg-green-100 hover:bg-green-200" :
                    s.status === "reserved" ? "bg-yellow-100 cursor-not-allowed" : "bg-gray-300 cursor-not-allowed"
                  }`}
                  title={s.status === "reserved" ? `Reserved until ${s.expiresAt}` : s.status}
                >
                  {s.number}
                </button>
              ))}
            </div>

            <p className="mt-3 text-sm text-gray-600">
              Click an available seat to reserve for 1 hour. Complete payment to confirm and mark seat unavailable.
            </p>
          </div>
        </div>

        <aside className="w-64 bg-white rounded-lg shadow p-5">
          <p className="text-sm text-gray-500">Price</p>
          <p className="text-2xl font-semibold text-indigo-600 mb-4">₦{event.price.toLocaleString()}</p>

          <SignedIn>
            <button
              onClick={handleBuy}
              disabled={!seats.some(s => s.reservedBy === userId && s.status === "reserved") || paying}
              className="w-full px-4 py-2 rounded-md bg-indigo-600 text-white disabled:opacity-50"
            >
              {paying ? "Processing..." : "Buy Ticket"}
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
