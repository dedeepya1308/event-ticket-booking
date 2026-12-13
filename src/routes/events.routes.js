
const express = require("express");

const authMiddleware = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/admin.middleware");

const eventController = require("../controllers/event.controller");

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  eventController.createEvent
);

module.exports = router;
