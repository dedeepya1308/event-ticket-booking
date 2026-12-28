
const express = require("express");

const authMiddleware = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/admin.middleware");

const eventController = require("../controllers/event.controller");
const bookingController = require("../controllers/booking.controller");

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  eventController.createEvent
);

router.get(
  "/",
  authMiddleware,
  eventController.getUpcomingEvents
);


router.get(
  "/search",
  authMiddleware,
  eventController.searchEvents
);

router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  eventController.updateEvent
);

router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  eventController.deleteEvent
);

router.post(
  "/:id/add-seats",
  authMiddleware,
  adminMiddleware,
  eventController.addSeats
);

router.post(
  "/:id/book",
  authMiddleware,
  bookingController.createBooking
);
module.exports = router;
