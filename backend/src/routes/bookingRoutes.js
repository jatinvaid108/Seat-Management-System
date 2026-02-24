const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  bookSeat,
  getBookingsForDate,
  cancelBooking,
  getAvailableSeats,
  releaseSeat,
  getMyBooking
} = require("../controllers/bookingController");

router.post("/book", protect, bookSeat);
router.get("/:date", protect, getBookingsForDate);
router.delete("/:id", protect, cancelBooking);
router.get("/available/:date", protect, getAvailableSeats);
router.post("/release", protect, releaseSeat);
router.get("/my/:date", protect, getMyBooking);
module.exports = router;