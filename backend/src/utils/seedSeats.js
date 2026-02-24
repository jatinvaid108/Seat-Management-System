const Seat = require("../models/Seat");

const seedSeats = async () => {
  try {
    const existingSeats = await Seat.countDocuments();
    if (existingSeats > 0) {
      console.log("Seats already seeded");
      return;
    }

    let seats = [];

    for (let i = 1; i <= 50; i++) {
      seats.push({
        seatNumber: i,
        type: i <= 40 ? "designated" : "floater",
      });
    }

    await Seat.insertMany(seats);
    console.log("50 seats inserted successfully");
  } catch (error) {
    console.error("Seat seeding failed:", error.message);
  }
};

module.exports = seedSeats;