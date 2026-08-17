const express = require("express");

const router =
  express.Router();


const {
  markAttendance,
  getAttendance,
  getMyAttendance,
  getManagerAttendance,
  updateAttendance
} = require("../controllers/attendanceController");


const {
  authenticate,
  authorize
} = require("../middleware/authMiddleware");


// =====================================================
// MANAGER ATTENDANCE
// IMPORTANT:
// Keep this BEFORE /:id routes
// =====================================================

router.get(
  "/manager",
  authenticate,
  authorize(
    "MANAGER"
  ),
  getManagerAttendance
);


// =====================================================
// GET ALL ATTENDANCE
// HR / MANAGER / ADMIN
// =====================================================

router.get(
  "/",
  authenticate,
  authorize(
    "ADMIN",
    "HR",
    "MANAGER"
  ),
  getAttendance
);


// =====================================================
// GET MY ATTENDANCE
// =====================================================

router.get(
  "/my/:employeeId",
  authenticate,
  authorize(
    "EMPLOYEE",
    "HR",
    "MANAGER",
    "ADMIN"
  ),
  getMyAttendance
);


// =====================================================
// MARK ATTENDANCE
// =====================================================

router.post(
  "/",
  authenticate,
  authorize(
    "EMPLOYEE",
    "HR",
    "MANAGER",
    "ADMIN"
  ),
  markAttendance
);


// =====================================================
// UPDATE ATTENDANCE
// =====================================================

router.put(
  "/:id",
  authenticate,
  authorize(
    "EMPLOYEE",
    "HR",
    "MANAGER",
    "ADMIN"
  ),
  updateAttendance
);


module.exports = router;