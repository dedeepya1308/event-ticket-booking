const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Event Ticket Booking API is running",
  });
});

// Mount authentication routes
app.use("/api/auth", authRoutes);

module.exports = app;