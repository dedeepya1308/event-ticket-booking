
import { useEffect, useState } from "react";
import { getMyBookings, cancelBooking } from "../services/bookingService";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await getMyBookings();

      setBookings(
        Array.isArray(response)
          ? response
          : response.bookings || response.data || []
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      await cancelBooking(bookingId);
      await fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to cancel booking");
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return <p className="p-8 text-center">Loading bookings...</p>;
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          My Bookings
        </h1>

        <p className="mb-8 text-gray-600">
          View and manage your event tickets.
        </p>

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        {bookings.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow">
            <h2 className="text-xl font-semibold">No bookings yet</h2>
            <p className="mt-2 text-gray-500">
              Your event bookings will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {bookings.map((booking) => {
              const bookingId = booking.id || booking.bookingId;

              return (
                <div
                  key={bookingId}
                  className="rounded-xl bg-white p-6 shadow"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">
                        {booking.event?.name ||
                          booking.eventName ||
                          "Event"}
                      </h2>

                      <p className="mt-2 text-sm text-gray-500">
                        Booking ID: {bookingId}
                      </p>

                      <p className="mt-1 text-gray-600">
                        Tickets: {booking.tickets ?? booking.quantity ?? "-"}
                      </p>

                      <p className="mt-1 text-gray-600">
                        Total: ₹
                        {booking.totalAmount ??
                          booking.totalPrice ??
                          "-"}
                      </p>

                      <p className="mt-2 font-medium">
                        Status: {booking.status || "Confirmed"}
                      </p>
                    </div>

                    {booking.status?.toLowerCase() !== "cancelled" && (
                      <button
                        onClick={() => handleCancel(bookingId)}
                        disabled={cancellingId === bookingId}
                        className="h-fit rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {cancellingId === bookingId
                          ? "Cancelling..."
                          : "Cancel Booking"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyBookings;
