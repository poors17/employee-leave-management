const LeaveType = require("../models/LeaveType");

// ==========================================
// GET ALL ACTIVE LEAVE TYPES
// ==========================================
const getLeaveTypes = async (req, res) => {
  try {
    const leaveTypes = await LeaveType.find({
      isActive: true,
    }).sort({
      name: 1,
    });

    res.status(200).json(leaveTypes);
  } catch (error) {
    console.error("Get leave types error:", error);

    res.status(500).json({
      message: "Failed to fetch leave types",
      error: error.message,
    });
  }
};


// ==========================================
// GET LEAVE TYPE BY ID
// ==========================================
const getLeaveTypeById = async (req, res) => {
  try {
    const leaveType = await LeaveType.findById(
      req.params.id
    );

    if (!leaveType) {
      return res.status(404).json({
        message: "Leave type not found",
      });
    }

    res.status(200).json(leaveType);
  } catch (error) {
    console.error(
      "Get leave type error:",
      error
    );

    res.status(500).json({
      message: "Failed to fetch leave type",
      error: error.message,
    });
  }
};


// ==========================================
// CREATE LEAVE TYPE
// HR / ADMIN
// ==========================================
const createLeaveType = async (req, res) => {
  try {
    const {
      name,
      description,
      defaultDays,
      isActive,
    } = req.body;

    if (
      !name ||
      defaultDays === undefined
    ) {
      return res.status(400).json({
        message:
          "Leave type name and default days are required",
      });
    }

    if (
      Number.isNaN(Number(defaultDays)) ||
      Number(defaultDays) < 0
    ) {
      return res.status(400).json({
        message:
          "Default days must be a valid non-negative number",
      });
    }

    const existingLeaveType =
      await LeaveType.findOne({
        name: name.trim(),
      });

    if (existingLeaveType) {
      return res.status(409).json({
        message: "Leave type already exists",
      });
    }

    const leaveType =
      await LeaveType.create({
        name: name.trim(),
        description,
        defaultDays: Number(defaultDays),
        isActive:
          isActive !== undefined
            ? isActive
            : true,
      });

    res.status(201).json({
      message:
        "Leave type created successfully",
      leaveType,
    });
  } catch (error) {
    console.error(
      "Create leave type error:",
      error
    );

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Leave type already exists",
      });
    }

    res.status(500).json({
      message: "Failed to create leave type",
      error: error.message,
    });
  }
};


// ==========================================
// UPDATE LEAVE TYPE
// HR / ADMIN
// ==========================================
const updateLeaveType = async (req, res) => {
  try {
    const {
      name,
      description,
      defaultDays,
      isActive,
    } = req.body;

    const leaveType =
      await LeaveType.findById(
        req.params.id
      );

    if (!leaveType) {
      return res.status(404).json({
        message: "Leave type not found",
      });
    }

    if (name !== undefined) {
      leaveType.name = name.trim();
    }

    if (description !== undefined) {
      leaveType.description =
        description;
    }

    if (defaultDays !== undefined) {
      if (
        Number.isNaN(Number(defaultDays)) ||
        Number(defaultDays) < 0
      ) {
        return res.status(400).json({
          message:
            "Default days must be a valid non-negative number",
        });
      }

      leaveType.defaultDays =
        Number(defaultDays);
    }

    if (isActive !== undefined) {
      leaveType.isActive = isActive;
    }

    await leaveType.save();

    res.status(200).json({
      message:
        "Leave type updated successfully",
      leaveType,
    });
  } catch (error) {
    console.error(
      "Update leave type error:",
      error
    );

    res.status(500).json({
      message: "Failed to update leave type",
      error: error.message,
    });
  }
};


module.exports = {
  getLeaveTypes,
  getLeaveTypeById,
  createLeaveType,
  updateLeaveType,
};