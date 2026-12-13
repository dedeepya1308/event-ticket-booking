
jest.mock("../src/services/booking.service", () => ({
  bookTickets: jest.fn(),
  getUserBookings: jest.fn(),
  cancelBooking: jest.fn(),
}));

const bookingController = require("../src/controllers/booking.controller");
const bookingService = require("../src/services/booking.service");

describe("Booking Controller - Error Handling", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      body: {},
      params: { id: "1" },
      user: { userId: 1 },
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    next = jest.fn();
  });

  test("should forward unexpected errors during ticket booking", async () => {
    const error = new Error("Database failure");

    bookingService.bookTickets.mockRejectedValue(error);
    req.body = { tickets: 2 };

    await bookingController.createBooking(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  test("should forward unexpected errors when retrieving bookings", async () => {
    const error = new Error("Database failure");

    bookingService.getUserBookings.mockRejectedValue(error);

    await bookingController.getMyBookings(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  test("should forward unexpected errors during booking cancellation", async () => {
    const error = new Error("Database failure");

    bookingService.cancelBooking.mockRejectedValue(error);

    await bookingController.cancelMyBooking(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });
    test("should reject an invalid event ID", async () => {
  req.params.id = "invalid";

  await bookingController.createBooking(req, res, next);

  expect(res.status).toHaveBeenCalledWith(400);
  expect(res.json).toHaveBeenCalledWith({
    message: "Invalid event ID",
  });
  expect(bookingService.bookTickets).not.toHaveBeenCalled();
  expect(next).not.toHaveBeenCalled();
});

test("should reject an invalid booking ID", async () => {
  req.params.id = "invalid";

  await bookingController.cancelMyBooking(req, res, next);

  expect(res.status).toHaveBeenCalledWith(400);
  expect(res.json).toHaveBeenCalledWith({
    message: "Invalid booking ID",
  });
  expect(bookingService.cancelBooking).not.toHaveBeenCalled();
  expect(next).not.toHaveBeenCalled();
});

});
