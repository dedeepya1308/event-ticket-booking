const express = require("express");

const authMiddleware = require("../middleware/auth.middleware");
const bookingController = require("../controllers/booking.controller");

const router = express.Router();

router.post(
  "/:id/book",
  authMiddleware,
  bookingController.createBooking
);

router.get(
  "/me",
  authMiddleware,
  bookingController.getMyBookings
);

router.post(
  "/:id/cancel",
  authMiddleware,
  bookingController.cancelMyBooking
);



module.exports = router;