
const bookingService = require("../services/booking.service");
const { bookingSchema } = require("../validators/booking.validator");

const createBooking = async (req, res, next) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    const validation = bookingSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: validation.error.issues[0].message,
      });
    }

    const booking = await bookingService.bookTickets(
      req.user.userId,
      eventId,
      validation.data.tickets
    );

    return res.status(201).json({
      message: "Tickets booked successfully",
      booking,
    });
  } catch (error) {
    if ([400, 404, 409].includes(error.statusCode)) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }

    next(error);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getUserBookings(
      req.user.userId
    );

    return res.status(200).json({
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getAllBookings();

    return res.status(200).json({
      message: "All bookings retrieved successfully",
      bookings,
    });
  } catch (error) {
    next(error);
  }
};


const getAdminDashboardStats = async (req, res, next) => {
  try {
    const stats = await bookingService.getAdminDashboardStats();

    return res.status(200).json({
      message: "Dashboard statistics retrieved successfully",
      stats,
    });
  } catch (error) {
    next(error);
  }
};

const cancelMyBooking = async (req, res, next) => {
  try {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    const booking = await bookingService.cancelBooking(
      req.user.userId,
      bookingId
    );

    return res.status(200).json({
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    if ([400, 403, 404, 409].includes(error.statusCode)) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }

    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,getAllBookings,
  cancelMyBooking,getAdminDashboardStats,
};
