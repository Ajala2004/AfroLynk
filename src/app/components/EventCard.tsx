// app/components/EventCard.tsx
"use client";

import Link from "next/link";

type Event = {
  _id: string;
  name: string;
  description: string;
  date: string;
  venue: string;
  price: number;
  imageUrl: string;
};

export default function EventCard({ event }: { event: Event }) {
  const eventDate = new Date(event.date).toLocaleDateString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <article className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition">
      <Link href={`/events/${event._id}`} aria-label={`View details for ${event.name}`}>
        <img
          src={event.imageUrl}
          alt={event.name}
          className="w-full h-48 object-cover"
          loading="lazy"
        />
      </Link>

      <div className="p-5">
        <h3 className="text-xl font-semibold mb-2">{event.name}</h3>
        <p className="text-gray-700 text-sm mb-3 line-clamp-3">{event.description}</p>

        <div className="flex items-center justify-between mt-3">
          <div>
            <p className="text-indigo-600 font-semibold">₦{event.price.toLocaleString()}</p>
            <p className="text-gray-500 text-xs">{eventDate} • {event.venue}</p>
          </div>
          <Link href={`/event/${event._id}`} className="px-3 py-1.5 bg-indigo-600 text-white rounded-md text-sm">
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
