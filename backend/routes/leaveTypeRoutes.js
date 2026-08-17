const express = require("express");

const LeaveType = require("../models/LeaveType");

const {
  authenticate,
  authorize
} = require("../middleware/authMiddleware");

const router = express.Router();


// =====================================================
// GET ALL ACTIVE LEAVE TYPES
// =====================================================

router.get(
  "/",
  authenticate,
  async (req, res) => {
    try {

      const leaveTypes =
        await LeaveType.find({
          isActive: true
        }).sort({
          name: 1
        });

      res.json(leaveTypes);

    } catch (error) {

      console.error(
        "Get leave types error:",
        error
      );

      res.status(500).json({
        message: "Failed to fetch leave types",
        error: error.message
      });

    }
  }
);


// =====================================================
// CREATE LEAVE TYPE
// HR / ADMIN
// =====================================================

router.post(
  "/",
  authenticate,
  authorize("HR", "ADMIN"),
  async (req, res) => {
    try {

      const {
        name,
        description,
        defaultDays
      } = req.body;

      if (
        !name ||
        defaultDays === undefined
      ) {
        return res.status(400).json({
          message:
            "Name and default days are required"
        });
      }

      const existing =
        await LeaveType.findOne({
          name: name.trim()
        });

      if (existing) {
        return res.status(409).json({
          message:
            "Leave type already exists"
        });
      }

      const leaveType =
        await LeaveType.create({
          name: name.trim(),
          description,
          defaultDays
        });

      res.status(201).json({
        message:
          "Leave type created successfully",
        leaveType
      });

    } catch (error) {

      console.error(
        "Create leave type error:",
        error
      );

      res.status(500).json({
        message:
          "Failed to create leave type",
        error: error.message
      });

    }
  }
);


module.exports = router;