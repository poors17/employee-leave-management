const express = require("express");

const {
  getDashboard,
  getMyDashboard
} = require("../controllers/dashboardController");

const {
  authenticate,
  authorize
} = require("../middleware/authMiddleware");

const router = express.Router();


// =====================================================
// LOGGED-IN EMPLOYEE DASHBOARD
// =====================================================
router.get(
  "/me",
  authenticate,
  getMyDashboard
);


// =====================================================
// HR / ADMIN DASHBOARD
// =====================================================
router.get(
  "/",
  authenticate,
  authorize("HR", "ADMIN"),
  getDashboard
);


module.exports = router;