const express = require("express");

const {
  applyLeave,
  getLeaveRequests,
  getMyLeaveRequests,
  approveLeave,
  rejectLeave
} = require("../controllers/leaveController");

const {
  authenticate,
  authorize
} = require("../middleware/authMiddleware");

const router = express.Router();


// =====================================================
// APPLY LEAVE
// =====================================================

router.post(
  "/",
  authenticate,
  authorize(
    "EMPLOYEE",
    "HR",
    "ADMIN"
  ),
  applyLeave
);


// =====================================================
// GET ALL LEAVE REQUESTS
// HR / MANAGER / ADMIN
// =====================================================

router.get(
  "/",
  authenticate,
  authorize(
    "HR",
    "MANAGER",
    "ADMIN"
  ),
  getLeaveRequests
);


// =====================================================
// GET MY LEAVE REQUESTS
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
  getMyLeaveRequests
);


// =====================================================
// APPROVE LEAVE
// =====================================================

router.put(
  "/:id/approve",
  authenticate,
  authorize(
    "MANAGER",
    "HR",
    "ADMIN"
  ),
  approveLeave
);


// =====================================================
// REJECT LEAVE
// =====================================================

router.put(
  "/:id/reject",
  authenticate,
  authorize(
    "MANAGER",
    "HR",
    "ADMIN"
  ),
  rejectLeave
);


module.exports = router;