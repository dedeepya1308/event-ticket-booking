
const {
  createEventSchema,
  updateEventSchema,
  addSeatsSchema,
} = require("../validators/event.validator");

const eventService = require("../services/event.service");
const createEvent = async (req, res, next) => {
  try {
    const validationResult = createEventSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: validationResult.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const event = await eventService.createEvent(validationResult.data);

    return res.status(201).json({
      message: "Event created successfully",
      event,
    });
  } catch (error) {
    return next(error);
  }
};


const getUpcomingEvents = async (req, res, next) => {
  try {
    const events = await eventService.getUpcomingEvents();

    return res.status(200).json({
      message: "Upcoming events retrieved successfully",
      events,
    });
  } catch (error) {

    return next(error);
  }
};


const searchEvents = async (req, res, next) => {
  try {
    const { name, category, venue } = req.query;

    const events = await eventService.searchEvents({
      name,
      category,
      venue,
    });

    return res.status(200).json({
      message: "Events retrieved successfully",
      events,
    });
  } catch (error) {
    return next(error);
  }
};

const updateEvent = async (req, res, next) => {
  try {
    const validationResult = updateEventSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: validationResult.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    const event = await eventService.updateEvent(
      eventId,
      validationResult.data
    );

    return res.status(200).json({
      message: "Event updated successfully",
      event,
    });
  } catch (error) {
    if (error.statusCode === 404) {
      return res.status(404).json({ message: error.message });
    }

    if (error.statusCode === 400) {
      return res.status(400).json({ message: error.message });
    }

    return next(error);
  }
};

const deleteEvent = async (req, res, next) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    await eventService.deleteEvent(eventId);

    return res.status(200).json({
      message: "Event deleted successfully",
    });
  } catch (error) {
    if (error.statusCode === 404 || error.statusCode === 409) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }

    return next(error);
  }
};

const addSeats = async (req, res, next) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    const validationResult = addSeatsSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: validationResult.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const event = await eventService.addSeats(
      eventId,
      validationResult.data.seats
    );

    return res.status(200).json({
      message: "Seats added successfully",
      event,
    });
  } catch (error) {
    if (error.statusCode === 404) {
      return res.status(404).json({
        message: error.message,
      });
    }

    return next(error);
  }
};
module.exports = { createEvent, getUpcomingEvents, searchEvents, updateEvent, deleteEvent, addSeats };
