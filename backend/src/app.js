const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth.routes");
const eventRoutes = require("./routes/events.routes");
const bookingRoutes = require("./routes/booking.routes");
const errorMiddleware = require("./middleware/error.middleware");
const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Event Ticket Booking API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);

app.use(errorMiddleware);

module.exports = app;