
import { useLocation, useNavigate } from "react-router-dom";

function BookingConfirmation() {
  const navigate = useNavigate();
  const location = useLocation();

  const booking = location.state?.booking;
  const event = location.state?.event;

  if (!booking || !event) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6">
        <h1 className="text-2xl font-bold mb-3">
          Booking Details Not Found
        </h1>

        <p className="text-gray-600 mb-5">
          Please check your bookings to view your ticket.
        </p>

        <button
          onClick={() => navigate("/my-bookings")}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg"
        >
          My Bookings
        </button>
      </div>
    );
  }

  const bookingDate = booking.createdAt
    ? new Date(booking.createdAt).toLocaleString("en-IN")
    : new Date().toLocaleString("en-IN");

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-2xl mx-auto">

        <div className="text-center mb-8">
          <div className="text-green-600 text-6xl mb-3">✓</div>

          <h1 className="text-3xl font-bold text-gray-900">
            Booking Confirmed!
          </h1>

          <p className="text-gray-600 mt-2">
            Your tickets have been booked successfully.
          </p>
        </div>

        {/* E-Ticket */}
        <div
          id="ticket"
          className="bg-white rounded-2xl shadow-lg overflow-hidden"
        >
          <div className="bg-blue-600 text-white p-6 text-center">
            <h2 className="text-2xl font-bold">EventBook</h2>
            <p className="mt-1 text-blue-100">E-Ticket Confirmation</p>
          </div>

          <div className="p-8">
            <div className="text-center mb-6">
              <p className="text-sm text-gray-500">
                BOOKING REFERENCE
              </p>

              <h2 className="text-2xl font-bold text-blue-700 mt-1">
                {booking.bookingReference || `#${booking.id}`}
              </h2>
            </div>

            <hr className="border-dashed mb-6" />

            <h3 className="text-xl font-bold mb-4">
              {event.name}
            </h3>

            <div className="grid grid-cols-2 gap-5 text-sm">
              <div>
                <p className="text-gray-500">Venue</p>
                <p className="font-semibold">{event.venue}</p>
              </div>

              <div>
                <p className="text-gray-500">Category</p>
                <p className="font-semibold">{event.category}</p>
              </div>

              <div>
                <p className="text-gray-500">Event Date</p>
                <p className="font-semibold">
                  {new Date(event.dateTime).toLocaleString("en-IN")}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Booking Date</p>
                <p className="font-semibold">{bookingDate}</p>
              </div>

              <div>
                <p className="text-gray-500">Tickets</p>
                <p className="font-semibold">{booking.tickets}</p>
              </div>

              <div>
                <p className="text-gray-500">Total Amount</p>
                <p className="font-semibold text-green-700">
                  ₹{booking.totalAmount}
                </p>
              </div>
            </div>

            <hr className="border-dashed my-6" />

            <div className="flex justify-between items-center">
              <span className="text-gray-500">Booking Status</span>

              <span className="bg-green-100 text-green-700 px-4 py-1 rounded-full font-semibold">
                {booking.status}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => window.print()}
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700"
          >
            Print / Download Ticket
          </button>

          <button
            onClick={() => navigate("/my-bookings")}
            className="flex-1 bg-gray-800 text-white py-3 rounded-lg hover:bg-gray-900"
          >
            My Bookings
          </button>
        </div>

        <button
          onClick={() => navigate("/events")}
          className="w-full mt-4 text-blue-600 hover:underline"
        >
          Explore More Events
        </button>
      </div>

      <style>{`
        @media print {
          body {
            background: white;
          }

          body * {
            visibility: hidden;
          }

          #ticket, #ticket * {
            visibility: visible;
          }

          #ticket {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            box-shadow: none;
          }
        }
      `}</style>
    </div>
  );
}

export default BookingConfirmation;
