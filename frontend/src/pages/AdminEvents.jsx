
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllEvents, deleteEvent } from "../services/eventService";

function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await getAllEvents();

      setEvents(
        Array.isArray(response)
          ? response
          : response.events || response.data || []
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleDelete = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    try {
      await deleteEvent(eventId);
      setEvents((prev) => prev.filter((event) => event.id !== eventId));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete event");
    }
  };

  if (loading) return <p className="p-8">Loading events...</p>;

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Manage Events</h1>

          <Link
            to="/admin/events/create"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-white"
          >
            + Create Event
          </Link>
        </div>

        {error && <p className="mb-4 text-red-600">{error}</p>}

        {events.length === 0 ? (
          <p className="rounded-lg bg-white p-6">No events found.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow">
            <table className="w-full text-left">
              <thead className="bg-gray-200">
                <tr>
                  <th className="p-4">Event</th>
                  <th className="p-4">Venue</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {events.map((event) => (
                  <tr key={event.id} className="border-t">
                    <td className="p-4 font-medium">{event.name}</td>
                    <td className="p-4">{event.venue}</td>
                    <td className="p-4">
                      {new Date(event.dateTime).toLocaleString()}
                    </td>
                    <td className="p-4">₹{event.ticketPrice}</td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Link
                          to={`/admin/events/${event.id}/edit`}
                          className="rounded bg-blue-600 px-3 py-1 text-white"
                        >
                          Edit
                        </Link>

                        <button
                          onClick={() => handleDelete(event.id)}
                          className="rounded bg-red-600 px-3 py-1 text-white"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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

export default AdminEvents;
