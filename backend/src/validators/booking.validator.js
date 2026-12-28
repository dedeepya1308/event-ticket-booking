
const { z } = require("zod");

const bookingSchema = z.object({
  tickets: z.number().int().positive(
    "Tickets must be a positive integer"
  ),
});

module.exports = {
  bookingSchema,
};
