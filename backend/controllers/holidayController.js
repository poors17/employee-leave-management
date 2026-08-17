const Holiday = require("../models/Holiday");

// CREATE HOLIDAY
const createHoliday = async (req, res) => {
  try {
    const { name, date, description, isOptional } = req.body;

    if (!name || !date) {
      return res.status(400).json({
        message: "Holiday name and date are required"
      });
    }

    const existingHoliday = await Holiday.findOne({
      date: new Date(date)
    });

    if (existingHoliday) {
      return res.status(409).json({
        message: "Holiday already exists for this date"
      });
    }

    const holiday = await Holiday.create({
      name,
      date,
      description,
      isOptional: isOptional || false
    });

    res.status(201).json({
      message: "Holiday created successfully",
      holiday
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to create holiday",
      error: error.message
    });
  }
};


// GET ALL HOLIDAYS
const getHolidays = async (req, res) => {
  try {
    const holidays = await Holiday.find()
      .sort({ date: 1 });

    res.json(holidays);

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch holidays",
      error: error.message
    });
  }
};


// UPDATE HOLIDAY
const updateHoliday = async (req, res) => {
  try {
    const holiday = await Holiday.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!holiday) {
      return res.status(404).json({
        message: "Holiday not found"
      });
    }

    res.json({
      message: "Holiday updated successfully",
      holiday
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update holiday",
      error: error.message
    });
  }
};


// DELETE HOLIDAY
const deleteHoliday = async (req, res) => {
  try {
    const holiday = await Holiday.findByIdAndDelete(
      req.params.id
    );

    if (!holiday) {
      return res.status(404).json({
        message: "Holiday not found"
      });
    }

    res.json({
      message: "Holiday deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to delete holiday",
      error: error.message
    });
  }
};


module.exports = {
  createHoliday,
  getHolidays,
  updateHoliday,
  deleteHoliday
};