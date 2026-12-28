
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalBookings: 0,
    totalTicketsSold: 0,
    totalRevenue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get("/bookings/admin/stats");
        setStats(response.data.stats);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to load dashboard statistics"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Events",
      value: stats.totalEvents,
      color: "text-indigo-600",
    },
    {
      title: "Total Bookings",
      value: stats.totalBookings,
      color: "text-blue-600",
    },
    {
      title: "Tickets Sold",
      value: stats.totalTicketsSold,
      color: "text-green-600",
    },
    {
      title: "Total Revenue",
      value: `₹${stats.totalRevenue}`,
      color: "text-purple-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold text-gray-900">
          Admin Dashboard
        </h1>

        <p className="mt-2 text-gray-600">
          Welcome, Administrator!
        </p>

        {error && (
          <p className="mt-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        {/* Dashboard Statistics */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => (
            <div
              key={card.title}
              className="rounded-xl bg-white p-6 shadow"
            >
              <p className="text-gray-500">{card.title}</p>

              <h2 className={`mt-3 text-3xl font-bold ${card.color}`}>
                {loading ? "..." : card.value}
              </h2>
            </div>
          ))}
        </div>

        {/* Admin Management */}
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow">
            <h2 className="text-xl font-semibold">Manage Events</h2>

            <p className="mt-2 text-gray-500">
              Create, update and delete events.
            </p>

            <div className="mt-5 flex flex-col gap-3">
              <Link
                to="/admin/events/create"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-center text-white hover:bg-indigo-700"
              >
                Create Event
              </Link>

              <Link
                to="/admin/events"
                className="rounded-lg bg-gray-800 px-4 py-2 text-center text-white hover:bg-gray-900"
              >
                View All Events
              </Link>
            </div>
          </div>

          <div className="rounded-xl bg-white p-6 shadow">
            <h2 className="text-xl font-semibold">Manage Seats</h2>

            <p className="mt-2 text-gray-500">
              Update event seat availability.
            </p>

            <Link
              to="/admin/seats"
              className="mt-5 block rounded-lg bg-indigo-600 px-4 py-2 text-center text-white hover:bg-indigo-700"
            >
              Manage Seats
            </Link>
          </div>

          <div className="rounded-xl bg-white p-6 shadow">
            <h2 className="text-xl font-semibold">Manage Bookings</h2>

            <p className="mt-2 text-gray-500">
              View and filter customer bookings.
            </p>

            <Link
              to="/admin/bookings"
              className="mt-5 block rounded-lg bg-indigo-600 px-4 py-2 text-center text-white hover:bg-indigo-700"
            >
              View All Bookings
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
