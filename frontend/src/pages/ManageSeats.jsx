
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllEvents, addSeats } from "../services/eventService";

function ManageSeats() {
  const [events, setEvents] = useState([]);
  const [seatInputs, setSeatInputs] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchEvents = async () => {
    try {
      const response = await getAllEvents();
      setEvents(response.events || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleAddSeats = async (eventId) => {
    setError("");
    setMessage("");

    const seats = Number(seatInputs[eventId]);

    if (!Number.isInteger(seats) || seats <= 0) {
      setError("Please enter a positive whole number of seats.");
      return;
    }

    try {
      const response = await addSeats(eventId, seats);

      setMessage(response.message || "Seats added successfully!");

      setSeatInputs((prev) => ({
        ...prev,
        [eventId]: "",
      }));

      await fetchEvents();
    } catch (err) {
      setError(
        err.response?.data?.errors?.map((item) => item.message).join(", ") ||
        err.response?.data?.message ||
        "Failed to add seats"
      );
    }
  };

  if (loading) return <p className="p-8">Loading events...</p>;

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-6 text-3xl font-bold">Manage Seats</h1>

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        {message && (
          <p className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
            {message}
          </p>
        )}

        {events.length === 0 ? (
          <p className="rounded-lg bg-white p-6">No events found.</p>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <div
                key={event.id}
                className="flex flex-col justify-between gap-4 rounded-xl bg-white p-6 shadow md:flex-row md:items-center"
              >
                <div>
                  <h2 className="text-xl font-semibold">{event.name}</h2>
                  <p className="mt-1 text-gray-500">{event.venue}</p>
                  <p className="mt-2 text-sm text-gray-600">
                    Total Seats: {event.totalSeats}
                  </p>
                  <p className="text-sm text-gray-600">
                    Available Seats: {event.availableSeats}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Number of seats"
                    value={seatInputs[event.id] || ""}
                    onChange={(e) =>
                      setSeatInputs((prev) => ({
                        ...prev,
                        [event.id]: e.target.value,
                      }))
                    }
                    className="w-44 rounded-lg border border-gray-300 p-2"
                  />

                  <button
                    onClick={() => handleAddSeats(event.id)}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
                  >
                    Add Seats
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Link
          to="/admin"
          className="mt-6 inline-block text-indigo-600 hover:underline"
        >
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default ManageSeats;
