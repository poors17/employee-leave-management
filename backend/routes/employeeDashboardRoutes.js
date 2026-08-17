const express = require("express");

const {
  getEmployeeDashboard
} = require("../controllers/employeeDashboardController");

const {
  authenticate,
  authorize
} = require("../middleware/authMiddleware");


const router = express.Router();


router.get(
  "/",
  authenticate,
  authorize(
    "EMPLOYEE",
    "MANAGER",
    "HR",
    "ADMIN"
  ),
  getEmployeeDashboard
);


module.exports = router;