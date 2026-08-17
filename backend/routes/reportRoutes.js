const express = require("express");

const {
  attendanceReport,
  leaveReport,
  departmentReport
} = require("../controllers/reportController");

const {
  authenticate,
  authorize
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get(
  "/attendance",
  authenticate,
  authorize("HR", "ADMIN"),
  attendanceReport
);

router.get(
  "/leave",
  authenticate,
  authorize("HR", "ADMIN"),
  leaveReport
);

router.get(
  "/departments",
  authenticate,
  authorize("HR", "ADMIN"),
  departmentReport
);

module.exports = router;