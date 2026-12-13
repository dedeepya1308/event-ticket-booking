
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
});
