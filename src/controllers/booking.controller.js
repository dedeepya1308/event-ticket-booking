
const { createBookingSchema } = require("../validators/booking.validator");
const bookingService = require("../services/booking.service");

const createBooking = async (req, res, next) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    const validationResult = createBookingSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: validationResult.error.issues,
      });
    }

    const booking = await bookingService.bookTickets(
      req.user.userId,
      eventId,
      validationResult.data.tickets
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

    return next(error);
  }
};

module.exports = {
  createBooking,
};
