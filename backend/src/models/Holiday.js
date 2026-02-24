const mongoose = require("mongoose");

const holidaySchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    unique: true,
  },
  name: {
    type: String,
  },
});

module.exports = mongoose.model("Holiday", holidaySchema);