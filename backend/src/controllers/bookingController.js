const Booking = require("../models/Booking");
const Seat = require("../models/Seat");
const Holiday = require("../models/Holiday");

// Helper: Check weekend
const isWeekend = (date) => {
  const day = date.getDay();
  return day === 0 || day === 6;
};

// Helper: Check booking time
// TEMPORARY: 3PM + tomorrow restriction disabled for development
const isValidBookingTime = (bookingDate) => {
  const now = new Date();

  if (now.getHours() < 15) return false;

  const tomorrow = new Date();
  tomorrow.setDate(now.getDate() + 1);

  return (
    bookingDate.getDate() === tomorrow.getDate() &&
    bookingDate.getMonth() === tomorrow.getMonth() &&
    bookingDate.getFullYear() === tomorrow.getFullYear()
  );
};

// Helper: Check bench schedule
const hasPriority = (userBench, date) => {
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const weekNumber =
    Math.floor((date - startOfYear) / (7 * 24 * 60 * 60 * 1000)) % 2;

  const day = date.getDay(); // 0 = Sunday, 1 = Monday

  if (weekNumber === 0) {
    // Week 1
    if (userBench === 1 && day >= 1 && day <= 3) return true;
    if (userBench === 2 && day >= 4 && day <= 5) return true;
  } else {
    // Week 2
    if (userBench === 2 && day >= 1 && day <= 3) return true;
    if (userBench === 1 && day >= 4 && day <= 5) return true;
  }

  return false;
};

// ================= BOOK SEAT =================
exports.bookSeat = async (req, res) => {
  try {
    const { seatNumber, date } = req.body;

    // ✅ Validate date
    if (!date) {
      return res.status(400).json({ message: "Date is required" });
    }

    const bookingDate = new Date(date);

    if (isNaN(bookingDate.getTime())) {
      return res.status(400).json({ message: "Invalid date format" });
    }

    // ❌ Weekend check
    if (isWeekend(bookingDate)) {
      return res.status(400).json({ message: "Cannot book on weekend" });
    }

    // ❌ Holiday check (normalize date for safety)
    const startOfDay = new Date(bookingDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(bookingDate);
    endOfDay.setHours(23, 59, 59, 999);

    const holiday = await Holiday.findOne({
      date: { $gte: startOfDay, $lte: endOfDay },
    });

    if (holiday) {
      return res.status(400).json({ message: "Cannot book on holiday" });
    }

    // ❌ Booking time rule
    if (!isValidBookingTime(bookingDate)) {
      return res
        .status(400)
        .json({ message: "Booking not allowed at this time" });
    }

    // ❌ User already booked for this date
    const existingUserBooking = await Booking.findOne({
      user: req.user._id,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: "booked",
    });

    if (existingUserBooking) {
      return res
        .status(400)
        .json({ message: "You already booked a seat for this date" });
    }

    // ✅ Find seat
    const seat = await Seat.findOne({ seatNumber });
    if (!seat) {
      return res.status(404).json({ message: "Seat not found" });
    }

    // ❌ Seat already booked
    const seatBooked = await Booking.findOne({
      seat: seat._id,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: "booked",
    });

    if (seatBooked) {
      return res.status(400).json({ message: "Seat already booked" });
    }

    // ✅ Bench priority logic
    const priority = hasPriority(req.user.bench, bookingDate);

    if (seat.type === "designated" && !priority) {
      return res.status(403).json({
        message: "You cannot book designated seat on non-priority day",
      });
    }

    // ✅ Create booking
    const booking = await Booking.create({
      user: req.user._id,
      seat: seat._id,
      date: bookingDate,
    });

    res.status(201).json({
      message: "Seat booked successfully",
      booking,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET BOOKINGS FOR DATE =================
exports.getBookingsForDate = async (req, res) => {
  try {
    const date = new Date(req.params.date);

    if (isNaN(date.getTime())) {
      return res.status(400).json({ message: "Invalid date format" });
    }

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const bookings = await Booking.find({
      date: { $gte: startOfDay, $lte: endOfDay },
      status: "booked",
    })
      .populate("user", "name bench")
      .populate("seat", "seatNumber type");

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= CANCEL BOOKING =================
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    booking.status = "cancelled";
    await booking.save();

    res.json({ message: "Booking cancelled successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET AVAILABLE SEATS =================
exports.getAvailableSeats = async (req, res) => {
  try {
    const date = new Date(req.params.date);

    if (isNaN(date.getTime())) {
      return res.status(400).json({ message: "Invalid date format" });
    }

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const seats = await Seat.find();

    const bookings = await Booking.find({
      date: { $gte: startOfDay, $lte: endOfDay },
      status: "booked",
    });

    const bookedSeatIds = bookings.map((b) => b.seat.toString());

    const priority = hasPriority(req.user.bench, date);

    const seatsWithStatus = seats.map((seat) => {
      const isBooked = bookedSeatIds.includes(seat._id.toString());

      let isClickable = false;

      if (seat.type === "floater" && !isBooked) {
        isClickable = true;
      }

      if (seat.type === "designated") {
        if (priority && !isBooked) {
          isClickable = true;
        } else {
          isClickable = false;
        }
      }

      return {
        seatNumber: seat.seatNumber,
        type: seat.type,
        isBooked,
        isClickable,
      };
    });

    res.json(seatsWithStatus);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


exports.releaseSeat = async (req, res) => {
  try {
    const { seatNumber, date } = req.body;

    const bookingDate = new Date(date);

    const startOfDay = new Date(bookingDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(bookingDate);
    endOfDay.setHours(23, 59, 59, 999);

    const seat = await Seat.findOne({ seatNumber });

    const booking = await Booking.findOne({
      user: req.user._id,
      seat: seat._id,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: "booked",
    });

    if (!booking) {
      return res.status(404).json({ message: "No booking found to release" });
    }

    booking.status = "cancelled";
    await booking.save();

    res.json({ message: "Seat released successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMyBooking = async (req, res) => {
  try {
    const date = new Date(req.params.date);

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const booking = await Booking.findOne({
      user: req.user._id,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: "booked",
    }).populate("seat");

    if (!booking) {
      return res.json(null);
    }

    res.json({
      seatNumber: booking.seat.seatNumber,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};