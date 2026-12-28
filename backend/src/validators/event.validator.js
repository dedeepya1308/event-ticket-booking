
const { z } = require("zod");

const createEventSchema = z
  .object({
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
  })
  .refine(
    (data) => new Date(data.dateTime) > new Date(),
    {
      message: "Event date must be in the future",
      path: ["dateTime"],
    }
  );

const updateEventSchema = z
  .object({
    name: z.string().trim().min(1, "Event name is required").optional(),
    venue: z.string().trim().min(1, "Venue is required").optional(),
    category: z.string().trim().min(1, "Category is required").optional(),
    dateTime: z.string().datetime({
      message: "Invalid event date",
    }).optional(),
    ticketPrice: z.number().int().nonnegative(
      "Ticket price cannot be negative"
    ).optional(),
    totalSeats: z.number().int().positive(
      "Total seats must be greater than zero"
    ).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  })
  .refine(
    (data) =>
      !data.dateTime || new Date(data.dateTime) > new Date(),
    {
      message: "Event date must be in the future",
      path: ["dateTime"],
    }
  );

const addSeatsSchema = z.object({
  seats: z.number().int().positive(
    "Additional seats must be a positive integer"
  ),
});

module.exports = {
  createEventSchema,
  updateEventSchema,
  addSeatsSchema,
};
