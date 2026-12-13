const bookingController = require("../controllers/booking.controller");

router.post(
  "/:id/book",
  authMiddleware,
  bookingController.createBooking
);

module.exports = router;