const express = require("express");

const {
  createEmployee,
  getEmployees,
  getManagers,
  getEmployeeById,
  updateEmployee,
  assignManager,
  removeManager,
  deleteEmployee
} = require("../controllers/employeeController");

const {
  authenticate
} = require("../middleware/authMiddleware");

const router =
  express.Router();


// =====================================================
// GET MANAGERS
// IMPORTANT: BEFORE /:id
// =====================================================

router.get(
  "/managers",
  authenticate,
  getManagers
);


// =====================================================
// GET ALL EMPLOYEES
// =====================================================

router.get(
  "/",
  authenticate,
  getEmployees
);


// =====================================================
// CREATE EMPLOYEE
// =====================================================

router.post(
  "/",
  authenticate,
  createEmployee
);


// =====================================================
// ASSIGN MANAGER
// =====================================================

router.put(
  "/:id/manager",
  authenticate,
  assignManager
);


// =====================================================
// REMOVE MANAGER
// =====================================================

router.delete(
  "/:id/manager",
  authenticate,
  removeManager
);


// =====================================================
// GET EMPLOYEE BY ID
// =====================================================

router.get(
  "/:id",
  authenticate,
  getEmployeeById
);


// =====================================================
// UPDATE EMPLOYEE
// =====================================================

router.put(
  "/:id",
  authenticate,
  updateEmployee
);


// =====================================================
// DELETE EMPLOYEE
// =====================================================

router.delete(
  "/:id",
  authenticate,
  deleteEmployee
);


module.exports = router;