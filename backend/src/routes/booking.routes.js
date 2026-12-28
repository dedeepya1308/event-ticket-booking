
const express = require("express");

const authMiddleware = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/admin.middleware");
const bookingController = require("../controllers/booking.controller");

const router = express.Router();

// Create a booking
router.post(
  "/:id/book",
  authMiddleware,
  bookingController.createBooking
);

// Get logged-in user's bookings
router.get(
  "/me",
  authMiddleware,
  bookingController.getMyBookings
);
router.get(
  "/admin/stats",
  authMiddleware,
  adminMiddleware,
  bookingController.getAdminDashboardStats
);
// Admin: Get all bookings
router.get(
  "/admin/all",
  authMiddleware,
  adminMiddleware,
  bookingController.getAllBookings
);

// Cancel user's own booking
router.post(
  "/:id/cancel",
  authMiddleware,
  bookingController.cancelMyBooking
);

module.exports = router;
