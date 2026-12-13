
const { z } = require("zod");

const createEventSchema = z.object({
  name: z.string().trim().min(1, "Event name is required"),

  venue: z.string().trim().min(1, "Venue is required"),

  category: z.string().trim().min(1, "Category is required"),

  dateTime: z.string().datetime({
    message: "Invalid event date",
  }),

  ticketPrice: z.number().int().nonnegative(
    "Ticket price cannot be negative"
  ),

  totalSeats: z.number().int().positive(
    "Total seats must be greater than zero"
  ),
});

module.exports = { createEventSchema };
