const express = require("express");

const {
  getManagerDashboard,
  getMyTeam
} = require("../controllers/managerDashboardController");

const {
  authenticate,
  authorize
} = require("../middleware/authMiddleware");

const router = express.Router();


// =====================================================
// MANAGER DASHBOARD
// GET /api/manager-dashboard
// =====================================================

router.get(
  "/",
  authenticate,
  authorize("MANAGER"),
  getManagerDashboard
);


// =====================================================
// MY TEAM
// GET /api/manager-dashboard/team
// =====================================================

router.get(
  "/team",
  authenticate,
  authorize("MANAGER"),
  getMyTeam
);


module.exports = router;