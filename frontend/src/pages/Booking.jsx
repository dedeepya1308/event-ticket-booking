import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getAllEvents } from "../services/eventService";
import { createBooking } from "../services/bookingService";

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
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
        } else {
          setEvent(selectedEvent);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load event."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const ticketPrice = Number(event?.ticketPrice || 0);
  const availableSeats = Number(event?.availableSeats || 0);
  const totalAmount = ticketPrice * quantity;

  
const handleBooking = async () => {
  setError("");

  if (quantity < 1 || quantity > availableSeats) {
    setError("Please select a valid ticket quantity.");
    return;
  }

  setBookingLoading(true);

  try {
    const response = await createBooking(id, quantity);
    const newBooking = response.booking || response.data || response;

    navigate("/booking-confirmation", {
      state: {
        booking: newBooking,
        event,
      },
    });
  } catch (err) {
    setError(
      err.response?.data?.message || "Booking failed. Please try again."
    );
  } finally {
    setBookingLoading(false);
  }
};

if (!event) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold mb-2">Event not found</h2>
        <p className="text-gray-600 mb-4">
          The event details could not be loaded.
        </p>
        <button
          onClick={() => navigate("/events")}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg"
        >
          Back to Events
        </button>
      </div>
    </div>
  );
  }
  
  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow px-8 py-4">
        <button
          onClick={() => navigate(`/events/${id}`)}
          className="text-blue-600 font-semibold"
        >
          ← Back to Event
        </button>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-2">
          Book Your Tickets
        </h1>

        <p className="text-gray-500 mb-8">
          Select the number of tickets you want to book.
        </p>

        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-2xl font-bold mb-4">
            {event.name}
          </h2>

          <div className="space-y-2 text-gray-600 mb-6">
            <p>Venue: {event.venue}</p>
            <p>Category: {event.category}</p>
            <p>Ticket Price: ₹{ticketPrice.toFixed(2)}</p>
            <p>Available Seats: {availableSeats}</p>
          </div>

          <hr className="mb-6" />

          <label className="block font-semibold mb-3">
            Number of Tickets
          </label>

          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              className="w-10 h-10 bg-gray-200 rounded-lg disabled:opacity-40"
            >
              -
            </button>

            <span className="text-xl font-bold">{quantity}</span>

            <button
              onClick={() =>
                setQuantity((q) => Math.min(availableSeats, q + 1))
              }
              disabled={quantity >= availableSeats}
              className="w-10 h-10 bg-gray-200 rounded-lg disabled:opacity-40"
            >
              +
            </button>
          </div>

          <div className="bg-blue-50 rounded-lg p-5 mb-6">
            <div className="flex justify-between mb-2">
              <span>Price per ticket</span>
              <span>₹{ticketPrice.toFixed(2)}</span>
            </div>

            <div className="flex justify-between mb-2">
              <span>Quantity</span>
              <span>{quantity}</span>
            </div>

            <hr className="my-3 border-blue-200" />

            <div className="flex justify-between text-lg font-bold">
              <span>Total Amount</span>
              <span className="text-blue-700">
                ₹{totalAmount.toFixed(2)}
              </span>
            </div>
          </div>

          {error && (
            <p className="text-red-500 text-sm mb-4">{error}</p>
          )}

          <button
            onClick={handleBooking}
            disabled={bookingLoading || availableSeats <= 0}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {bookingLoading
              ? "Processing..."
              : availableSeats <= 0
              ? "Sold Out"
              : "Confirm Booking"}
          </button>
        </div>
      </main>
    </div>
  );
};

export default Booking;