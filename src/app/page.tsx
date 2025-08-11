"use client";

import { useEffect, useState } from "react";
import EventCard from "./components/EventCard";

type Event = {
  _id: string;
  name: string;
  description: string;
  date: string;
  venue: string;
  price: number;
  imageUrl: string;
};

export default function LandingPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/events")
      .then((res) => res.json())
      .then((data) => {
        setEvents(data.events || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-lg text-gray-600 animate-pulse">Loading amazing events...</p>
      </div>
    );

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight">
          Discover. Book. <span className="text-orange-500">Experience.</span>
        </h1>
        <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
          From concerts to conferences, AfroLynk connects you to the hottest events around you.
        </p>
      </div>

      {/* Event Grid */}
      {events.length === 0 ? (
        <p className="text-center text-gray-500 italic">No upcoming events at the moment. Check back soon!</p>
      ) : (
        <div className="grid gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((ev) => (
            <EventCard key={ev._id} event={ev} />
          ))}
        </div>
      )}
    </section>
  );
}
