const express = require("express");

const {
  getEmployeesForAssignment,
  getManagers,
  assignManager,
  removeManager
} = require(
  "../controllers/managerAssignmentController"
);

const {
  authenticate,
  authorize
} = require(
  "../middleware/authMiddleware"
);

const router = express.Router();


// =====================================================
// GET EMPLOYEES
// GET /api/manager-assignment/employees
// =====================================================

router.get(
  "/employees",
  authenticate,
  authorize("HR", "ADMIN"),
  getEmployeesForAssignment
);


// =====================================================
// GET MANAGERS
// GET /api/manager-assignment/managers
// =====================================================

router.get(
  "/managers",
  authenticate,
  authorize("HR", "ADMIN"),
  getManagers
);


// =====================================================
// ASSIGN MANAGER
// PUT /api/manager-assignment/:employeeId
// =====================================================

router.put(
  "/:employeeId",
  authenticate,
  authorize("HR", "ADMIN"),
  assignManager
);


// =====================================================
// REMOVE MANAGER
// DELETE /api/manager-assignment/:employeeId
// =====================================================

router.delete(
  "/:employeeId",
  authenticate,
  authorize("HR", "ADMIN"),
  removeManager
);


module.exports = router;