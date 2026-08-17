const User = require("../models/User");
const Employee = require("../models/Employee");


// =====================================================
// GET ADMIN DASHBOARD
// =====================================================

const getAdminDashboard = async (req, res) => {

  try {

    const totalUsers =
      await User.countDocuments();


    const activeUsers =
      await User.countDocuments({
        isActive: true
      });


    const inactiveUsers =
      await User.countDocuments({
        isActive: false
      });


    const totalEmployees =
      await Employee.countDocuments();


    const activeEmployees =
      await Employee.countDocuments({
        status: "ACTIVE"
      });


    const admins =
      await User.countDocuments({
        role: "ADMIN"
      });


    const hr =
      await User.countDocuments({
        role: "HR"
      });


    const managers =
      await User.countDocuments({
        role: "MANAGER"
      });


    const employees =
      await User.countDocuments({
        role: "EMPLOYEE"
      });


    res.status(200).json({

      totalUsers,

      activeUsers,

      inactiveUsers,

      totalEmployees,

      activeEmployees,

      roleCounts: {

        ADMIN: admins,

        HR: hr,

        MANAGER: managers,

        EMPLOYEE: employees

      }

    });


  } catch (error) {

    console.error(
      "Admin dashboard error:",
      error
    );


    res.status(500).json({

      message:
        "Failed to load admin dashboard",

      error:
        error.message

    });

  }

};


// =====================================================
// GET ALL USERS
// =====================================================

const getUsers = async (req, res) => {

  try {

    const users =
      await User.find()
        .select(
          "-password"
        )
        .populate(
          "employeeId",
          "employeeCode firstName lastName department designation email"
        )
        .sort({
          createdAt: -1
        });


    res.status(200).json({
      users
    });


  } catch (error) {

    console.error(
      "Get users error:",
      error
    );


    res.status(500).json({

      message:
        "Failed to fetch users",

      error:
        error.message

    });

  }

};


// =====================================================
// UPDATE USER ROLE
// =====================================================

const updateUserRole = async (
  req,
  res
) => {

  try {

    const {
      role
    } = req.body;


    const allowedRoles = [
      "ADMIN",
      "HR",
      "MANAGER",
      "EMPLOYEE"
    ];


    if (
      !role ||
      !allowedRoles.includes(role)
    ) {

      return res.status(400).json({

        message:
          "Invalid role"

      });

    }


    const user =
      await User.findById(
        req.params.id
      );


    if (!user) {

      return res.status(404).json({

        message:
          "User not found"

      });

    }


    // Prevent admin from changing own role
    if (
      req.user?.id &&
      String(req.user.id) ===
        String(user._id)
    ) {

      return res.status(400).json({

        message:
          "You cannot change your own role"

      });

    }


    user.role = role;


    await user.save();


    const updatedUser =
      await User.findById(
        user._id
      )
        .select(
          "-password"
        )
        .populate(
          "employeeId",
          "employeeCode firstName lastName department designation email"
        );


    res.status(200).json({

      message:
        "User role updated successfully",

      user:
        updatedUser

    });


  } catch (error) {

    console.error(
      "Update user role error:",
      error
    );


    res.status(500).json({

      message:
        "Failed to update user role",

      error:
        error.message

    });

  }

};


// =====================================================
// UPDATE USER STATUS
// =====================================================

const updateUserStatus = async (
  req,
  res
) => {

  try {

    const {
      isActive
    } = req.body;


    if (
      typeof isActive !==
      "boolean"
    ) {

      return res.status(400).json({

        message:
          "isActive must be true or false"

      });

    }


    const user =
      await User.findById(
        req.params.id
      );


    if (!user) {

      return res.status(404).json({

        message:
          "User not found"

      });

    }


    // Prevent admin from deactivating self
    if (
      req.user?.id &&
      String(req.user.id) ===
        String(user._id)
    ) {

      return res.status(400).json({

        message:
          "You cannot deactivate your own account"

      });

    }


    user.isActive =
      isActive;


    await user.save();


    const updatedUser =
      await User.findById(
        user._id
      )
        .select(
          "-password"
        )
        .populate(
          "employeeId",
          "employeeCode firstName lastName department designation email"
        );


    res.status(200).json({

      message:
        isActive
          ? "User activated successfully"
          : "User deactivated successfully",

      user:
        updatedUser

    });


  } catch (error) {

    console.error(
      "Update user status error:",
      error
    );


    res.status(500).json({

      message:
        "Failed to update user status",

      error:
        error.message

    });

  }

};


// =====================================================
// DELETE USER
// =====================================================

const deleteUser = async (
  req,
  res
) => {

  try {

    const user =
      await User.findById(
        req.params.id
      );


    if (!user) {

      return res.status(404).json({

        message:
          "User not found"

      });

    }


    // Prevent deleting own account
    if (
      req.user?.id &&
      String(req.user.id) ===
        String(user._id)
    ) {

      return res.status(400).json({

        message:
          "You cannot delete your own account"

      });

    }


    await User.findByIdAndDelete(
      req.params.id
    );


    res.status(200).json({

      message:
        "User deleted successfully"

    });


  } catch (error) {

    console.error(
      "Delete user error:",
      error
    );


    res.status(500).json({

      message:
        "Failed to delete user",

      error:
        error.message

    });

  }

};


module.exports = {

  getAdminDashboard,

  getUsers,

  updateUserRole,

  updateUserStatus,

  deleteUser

};