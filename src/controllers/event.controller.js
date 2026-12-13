
const { createEventSchema } = require("../validators/event.validator");
const eventService = require("../services/event.service");

const createEvent = async (req, res, next) => {
  try {
    // Validate incoming event details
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

    // Create event using the service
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

module.exports = { createEvent, getUpcomingEvents, searchEvents };
