const express = require("express");

const {
  register,
  login,
  linkEmployee
} = require("../controllers/authController");

const {
  authenticate
} = require("../middleware/authMiddleware");

const router = express.Router();


// Register
router.post(
  "/register",
  register
);


// Login
router.post(
  "/login",
  login
);


// Link existing logged-in user
// to an employee
router.post(
  "/link-employee",
  authenticate,
  linkEmployee
);


module.exports = router;