import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getAllEvents } from "../services/eventService";

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const data = await getAllEvents();

        const eventList = Array.isArray(data)
          ? data
          : data.events || data.data || [];

        const selectedEvent = eventList.find(
          (item) => String(item.id) === String(id)
        );

        if (!selectedEvent) {
          setError("Event not found.");
          return;
        }

        setEvent(selectedEvent);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load event details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const formatDate = (dateTime) => {
    return new Date(dateTime).toLocaleString("en-IN", {
      dateStyle: "full",
      timeStyle: "short",
    });
  };

  if (loading) {
    return <div className="text-center mt-20">Loading event details...</div>;
  }

  if (error) {
    return (
      <div className="text-center mt-20">
        <p className="text-red-500 mb-4">{error}</p>
        <button
          onClick={() => navigate("/events")}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg"
        >
          Back to Events
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow px-8 py-4">
        <button
          onClick={() => navigate("/events")}
          className="text-blue-600 font-semibold"
        >
          ← Back to Events
        </button>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">

          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-12 text-white">
            <p className="uppercase tracking-widest text-sm mb-3">
              {event.category}
            </p>

            <h1 className="text-4xl font-bold">
              {event.name}
            </h1>

            <p className="mt-3 text-blue-100">
              Event Code: {event.eventCode}
            </p>
          </div>

          <div className="p-8">
            <h2 className="text-2xl font-bold mb-6">
              Event Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              <div>
                <p className="text-gray-500 text-sm">Venue</p>
                <p className="font-semibold text-lg">{event.venue}</p>
              </div>

              <div>
                <p className="text-gray-500 text-sm">Date and Time</p>
                <p className="font-semibold text-lg">
                  {formatDate(event.dateTime)}
                </p>
              </div>

              <div>
                <p className="text-gray-500 text-sm">Ticket Price</p>
                <p className="font-semibold text-lg text-green-600">
                  ₹{event.ticketPrice}
                </p>
              </div>

              <div>
                <p className="text-gray-500 text-sm">Available Seats</p>
                <p className="font-semibold text-lg">
                  {event.availableSeats} / {event.totalSeats}
                </p>
              </div>

            </div>

            <div className="mt-8 border-t pt-6">
              <button
                disabled={event.availableSeats <= 0}
                onClick={() => navigate(`/events/${event.id}/book`)}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
              >
                {event.availableSeats > 0
                  ? "Book Tickets"
                  : "Sold Out"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default EventDetails;