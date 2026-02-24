const mongoose = require("mongoose");

const seatSchema = new mongoose.Schema({
  seatNumber: {
    type: Number,
    required: true,
    unique: true,
  },
  type: {
    type: String,
    enum: ["designated", "floater"],
    required: true,
  },
});

module.exports = mongoose.model("Seat", seatSchema);