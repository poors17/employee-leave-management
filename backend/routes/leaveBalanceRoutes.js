const express = require("express");

const {
  getLeaveBalances,
  getEmployeeBalances,
  createLeaveBalance,
  updateLeaveBalance
} = require("../controllers/leaveBalanceController");

const {
  authenticate,
  authorize
} = require("../middleware/authMiddleware");

const router = express.Router();


// =====================================================
// GET ALL
// =====================================================

router.get(
  "/",
  authenticate,
  authorize("HR", "ADMIN"),
  getLeaveBalances
);


// =====================================================
// GET EMPLOYEE BALANCES
// =====================================================

router.get(
  "/employee/:employeeId",
  authenticate,
  authorize(
    "EMPLOYEE",
    "MANAGER",
    "HR",
    "ADMIN"
  ),
  getEmployeeBalances
);


// =====================================================
// CREATE
// =====================================================

router.post(
  "/",
  authenticate,
  authorize("HR", "ADMIN"),
  createLeaveBalance
);


// =====================================================
// UPDATE
// =====================================================

router.put(
  "/:id",
  authenticate,
  authorize("HR", "ADMIN"),
  updateLeaveBalance
);


module.exports = router;