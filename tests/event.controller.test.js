
const eventController = require("../src/controllers/event.controller");
const eventService = require("../src/services/event.service");

jest.mock("../src/services/event.service");

describe("Event Controller - Error Handling", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      body: {},
      params: { id: "1" },
      query: {},
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    next = jest.fn();
  });

  test("should forward unexpected errors during event creation", async () => {
    const error = new Error("Database failure");
    eventService.createEvent.mockRejectedValue(error);

    req.body = {
      name: "Test Event",
      venue: "Test Venue",
      category: "Music",
      dateTime: "2099-03-15T10:00:00.000Z",
      ticketPrice: 500,
      totalSeats: 100,
    };

    await eventController.createEvent(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  test("should forward unexpected errors when retrieving events", async () => {
    const error = new Error("Database failure");
    eventService.getUpcomingEvents.mockRejectedValue(error);

    await eventController.getUpcomingEvents(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  test("should forward unexpected errors during event search", async () => {
    const error = new Error("Database failure");
    eventService.searchEvents.mockRejectedValue(error);

    await eventController.searchEvents(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  test("should forward unexpected errors during event update", async () => {
    const error = new Error("Database failure");
    eventService.updateEvent.mockRejectedValue(error);

    req.body = { name: "Updated Event" };

    await eventController.updateEvent(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  test("should forward unexpected errors during event deletion", async () => {
    const error = new Error("Database failure");
    eventService.deleteEvent.mockRejectedValue(error);

    await eventController.deleteEvent(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  test("should forward unexpected errors when adding seats", async () => {
    const error = new Error("Database failure");
    eventService.addSeats.mockRejectedValue(error);

    req.body = { seats: 10 };

    await eventController.addSeats(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });
    test("should return 400 when event update service throws a validation error", async () => {
  const error = new Error("Total seats cannot be less than booked seats");
  error.statusCode = 400;

  eventService.updateEvent.mockRejectedValue(error);
  req.body = { name: "Updated Event" };

  await eventController.updateEvent(req, res, next);

  expect(res.status).toHaveBeenCalledWith(400);
  expect(res.json).toHaveBeenCalledWith({
    message: "Total seats cannot be less than booked seats",
  });
  expect(next).not.toHaveBeenCalled();
    });
    test("should return 404 when adding seats to a nonexistent event", async () => {
  const error = new Error("Event not found");
  error.statusCode = 404;

  eventService.addSeats.mockRejectedValue(error);
  req.body = { seats: 10 };

  await eventController.addSeats(req, res, next);

  expect(res.status).toHaveBeenCalledWith(404);
  expect(res.json).toHaveBeenCalledWith({
    message: "Event not found",
  });
  expect(next).not.toHaveBeenCalled();
    });
    test("should reject an invalid event ID during event update", async () => {
  req.params.id = "invalid";
  req.body = { name: "Updated Event" };

  await eventController.updateEvent(req, res, next);

  expect(res.status).toHaveBeenCalledWith(400);
  expect(res.json).toHaveBeenCalledWith({
    message: "Invalid event ID",
  });
  expect(eventService.updateEvent).not.toHaveBeenCalled();
  expect(next).not.toHaveBeenCalled();
});

});
