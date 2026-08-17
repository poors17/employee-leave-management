const express = require("express");

const {
  createHoliday,
  getHolidays,
  updateHoliday,
  deleteHoliday
} = require("../controllers/holidayController");

const {
  authenticate,
  authorize
} = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/",
  authenticate,
  authorize("HR", "ADMIN"),
  createHoliday
);

router.get(
  "/",
  authenticate,
  authorize("EMPLOYEE", "MANAGER", "HR", "ADMIN"),
  getHolidays
);

router.put(
  "/:id",
  authenticate,
  authorize("HR", "ADMIN"),
  updateHoliday
);

router.delete(
  "/:id",
  authenticate,
  authorize("HR", "ADMIN"),
  deleteHoliday
);

module.exports = router;