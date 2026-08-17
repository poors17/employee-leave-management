const express = require("express");

const router =
  express.Router();


const {

  getAdminDashboard,

  getUsers,

  updateUserRole,

  updateUserStatus,

  deleteUser

} = require(
  "../controllers/adminController"
);


const {

  authenticate,

  authorize

} = require(
  "../middleware/authMiddleware"
);


// =====================================================
// ADMIN DASHBOARD
// =====================================================

router.get(

  "/dashboard",

  authenticate,

  authorize("ADMIN"),

  getAdminDashboard

);


// =====================================================
// GET USERS
// =====================================================

router.get(

  "/users",

  authenticate,

  authorize("ADMIN"),

  getUsers

);


// =====================================================
// UPDATE USER ROLE
// =====================================================

router.put(

  "/users/:id/role",

  authenticate,

  authorize("ADMIN"),

  updateUserRole

);


// =====================================================
// UPDATE USER STATUS
// =====================================================

router.put(

  "/users/:id/status",

  authenticate,

  authorize("ADMIN"),

  updateUserStatus

);


// =====================================================
// DELETE USER
// =====================================================

router.delete(

  "/users/:id",

  authenticate,

  authorize("ADMIN"),

  deleteUser

);


module.exports = router;