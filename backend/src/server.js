const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const seedSeats = require("./utils/seedSeats");
const bookingRoutes = require("./routes/bookingRoutes");

// Load env variables
dotenv.config();

// Create app
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

// Health check route
app.get("/", (req, res) => {
  res.send("Seat Management API Running...");
});

app.use("/api/bookings", bookingRoutes);

// Connect DB and start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await seedSeats();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();