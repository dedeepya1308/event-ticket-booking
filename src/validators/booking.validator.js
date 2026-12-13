
const { z } = require("zod");

const createBookingSchema = z.object({
  tickets: z.number().int().positive(
    "Ticket quantity must be a positive integer"
  ),
});

module.exports = {
  createBookingSchema,
};
