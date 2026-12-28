
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllEvents } from "../services/eventService";
import { useAuth } from "../context/AuthContext";

const Events = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [eventDate, setEventDate] = useState("");
  const [sortPrice, setSortPrice] = useState("DEFAULT");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await getAllEvents();

        const eventList = Array.isArray(data)
          ? data
          : data.events || data.data || [];

        setEvents(eventList);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to fetch events."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const categories = [
    ...new Set(events.map((event) => event.category).filter(Boolean)),
  ];

  const filteredEvents = useMemo(() => {
    let result = events.filter((event) => {
      const matchesSearch =
        event.name?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "ALL" || event.category === category;

      const matchesDate =
        !eventDate ||
        (event.dateTime &&
          new Date(event.dateTime).toISOString().slice(0, 10) === eventDate);

      return matchesSearch && matchesCategory && matchesDate;
    });

    if (sortPrice === "LOW_TO_HIGH") {
      result.sort(
        (a, b) => Number(a.ticketPrice) - Number(b.ticketPrice)
      );
    } else if (sortPrice === "HIGH_TO_LOW") {
      result.sort(
        (a, b) => Number(b.ticketPrice) - Number(a.ticketPrice)
      );
    }

    return result;
  }, [events, search, category, eventDate, sortPrice]);

  const clearFilters = () => {
    setSearch("");
    setCategory("ALL");
    setEventDate("");
    setSortPrice("DEFAULT");
  };

  const formatDate = (dateTime) => {
    if (!dateTime) return "Date not available";

    return new Date(dateTime).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="bg-white shadow px-8 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-600">
          EventBook
        </h1>

        <div className="flex items-center gap-5">
          <span className="text-gray-600">
            Welcome, {user?.name || "User"}
          </span>

          <button
            onClick={logout}
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-10">
        <h2 className="text-3xl font-bold mb-2">
          Explore Events
        </h2>

        <p className="text-gray-500 mb-8">
          Discover and book tickets for exciting events.
        </p>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow p-6 mb-8">
          <h3 className="text-xl font-semibold mb-5">
            Search and Filter Events
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Search event name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border rounded-lg p-3 w-full"
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="border rounded-lg p-3 w-full"
            >
              <option value="ALL">All Categories</option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="border rounded-lg p-3 w-full"
            />

            <select
              value={sortPrice}
              onChange={(e) => setSortPrice(e.target.value)}
              className="border rounded-lg p-3 w-full"
            >
              <option value="DEFAULT">Default Price Order</option>
              <option value="LOW_TO_HIGH">Price: Low to High</option>
              <option value="HIGH_TO_LOW">Price: High to Low</option>
            </select>
          </div>

          <button
            onClick={clearFilters}
            className="mt-5 bg-gray-800 text-white px-5 py-2 rounded-lg hover:bg-gray-900"
          >
            Clear Filters
          </button>
        </div>

        {loading && (
          <p className="text-center text-gray-500 py-10">
            Loading events...
          </p>
        )}

        {error && (
          <p className="text-center text-red-500 py-10">
            {error}
          </p>
        )}

        {!loading && !error && (
          <>
            <p className="text-gray-600 mb-5">
              Showing {filteredEvents.length} of {events.length} events
            </p>

            {filteredEvents.length === 0 ? (
              <p className="text-center text-gray-500 py-10">
                No matching events found.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEvents.map((event) => (
                  <div
                    key={event.id}
                    className="bg-white rounded-xl shadow hover:shadow-lg transition overflow-hidden"
                  >
                    <div className="h-40 bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center">
                      <span className="text-white text-2xl font-bold">
                        {event.category || "EVENT"}
                      </span>
                    </div>

                    <div className="p-6">
                      <h3 className="text-xl font-bold mb-3">
                        {event.name}
                      </h3>

                      <p className="text-gray-600 mb-2">
                        <span className="font-semibold">Venue:</span>{" "}
                        {event.venue}
                      </p>

                      <p className="text-gray-600 mb-2">
                        <span className="font-semibold">Date:</span>{" "}
                        {formatDate(event.dateTime)}
                      </p>

                      <p className="text-gray-600 mb-2">
                        <span className="font-semibold">Category:</span>{" "}
                        {event.category}
                      </p>

                      <p className="text-gray-600 mb-4">
                        <span className="font-semibold">Price:</span>{" "}
                        ₹{event.ticketPrice}
                      </p>

                      <button
                        onClick={() => navigate(`/events/${event.id}`)}
                        className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default Events;
