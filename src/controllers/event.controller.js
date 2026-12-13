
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

module.exports = { createEvent };
