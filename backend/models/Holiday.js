const mongoose = require("mongoose");

const holidaySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    date: {
      type: Date,
      required: true,
      unique: true
    },

    description: {
      type: String
    },

    isOptional: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports =
  mongoose.model("Holiday", holidaySchema);