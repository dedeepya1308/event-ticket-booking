
import api from "./api";

export const createBooking = async (eventId, quantity) => {
  const response = await api.post(`/bookings/${eventId}/book`, {
    tickets: quantity,
  });

  return response.data;
};

  

export const getMyBookings = async () => {
  const response = await api.get("/bookings/me");
  return response.data;
};

export const cancelBooking = async (bookingId) => {
  const response = await api.post(`/bookings/${bookingId}/cancel`);
  return response.data;
};
