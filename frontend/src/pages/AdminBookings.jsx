
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await api.get("/bookings/admin/all");
        setBookings(response.data.bookings || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load bookings"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        booking.user?.name?.toLowerCase().includes(searchText) ||
        booking.user?.email?.toLowerCase().includes(searchText) ||
        booking.event?.name?.toLowerCase().includes(searchText);

      const matchesStatus =
        status === "ALL" || booking.status === status;

      const bookingDate = new Date(booking.createdAt);
      const dateOnly = new Date(
        bookingDate.getFullYear(),
        bookingDate.getMonth(),
        bookingDate.getDate()
      );

      const matchesStartDate =
        !startDate || dateOnly >= new Date(`${startDate}T00:00:00`);

      const matchesEndDate =
        !endDate || dateOnly <= new Date(`${endDate}T23:59:59`);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesStartDate &&
        matchesEndDate
      );
    });
  }, [bookings, search, status, startDate, endDate]);

  const clearFilters = () => {
    setSearch("");
    setStatus("ALL");
    setStartDate("");
    setEndDate("");
  };

  if (loading) {
    return <p className="p-8">Loading bookings...</p>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-7xl">

        <h1 className="mb-6 text-3xl font-bold">
          Manage Bookings
        </h1>

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        {/* Statistics */}
        <div className="mb-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-white p-5 shadow">
            <p className="text-gray-500">Total Bookings</p>
            <h2 className="mt-2 text-2xl font-bold">
              {bookings.length}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow">
            <p className="text-gray-500">Confirmed Bookings</p>
            <h2 className="mt-2 text-2xl font-bold text-green-600">
              {bookings.filter(
                (b) => b.status === "CONFIRMED"
              ).length}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow">
            <p className="text-gray-500">Cancelled Bookings</p>
            <h2 className="mt-2 text-2xl font-bold text-red-600">
              {bookings.filter(
                (b) => b.status === "CANCELLED"
              ).length}
            </h2>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 rounded-xl bg-white p-6 shadow">
          <h2 className="mb-4 text-lg font-semibold">
            Filter Bookings
          </h2>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">

            <input
              type="text"
              placeholder="Search customer or event..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border p-3"
            />

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border p-3"
            >
              <option value="ALL">All Statuses</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

            <div>
              <label className="mb-1 block text-sm text-gray-600">
                From Date
              </label>
              <input
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-gray-600">
                To Date
              </label>
              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border p-3"
              />
            </div>

          </div>

          <button
            onClick={clearFilters}
            className="mt-4 rounded-lg bg-gray-800 px-4 py-2 text-white hover:bg-gray-900"
          >
            Clear Filters
          </button>
        </div>

        {/* Booking Table */}
        <div className="mb-3 text-gray-600">
          Showing {filteredBookings.length} of {bookings.length} bookings
        </div>

        {filteredBookings.length === 0 ? (
          <div className="rounded-xl bg-white p-8 text-center shadow">
            No matching bookings found.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow">
            <table className="w-full text-left">
              <thead className="bg-gray-200">
                <tr>
                  <th className="p-4">Booking ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Event</th>
                  <th className="p-4">Tickets</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Booking Date</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="border-t">
                    <td className="p-4">#{booking.id}</td>

                    <td className="p-4">
                      <p className="font-medium">
                        {booking.user?.name || "N/A"}
                      </p>
                      <p className="text-sm text-gray-500">
                        {booking.user?.email || "N/A"}
                      </p>
                    </td>

                    <td className="p-4">
                      <p className="font-medium">
                        {booking.event?.name || "N/A"}
                      </p>
                      <p className="text-sm text-gray-500">
                        {booking.event?.venue || "N/A"}
                      </p>
                    </td>

                    <td className="p-4">{booking.tickets}</td>

                    <td className="p-4">
                      ₹{booking.totalAmount}
                    </td>

                    <td className="p-4">
                      {new Date(
                        booking.createdAt
                      ).toLocaleDateString()}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-sm ${
                          booking.status === "CONFIRMED"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {booking.status}
                      </span>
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

export default AdminBookings;
