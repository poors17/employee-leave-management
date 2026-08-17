const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Employee = require("../models/Employee");
const LeaveType = require("../models/LeaveType");
const LeaveBalance = require("../models/LeaveBalance");

// =====================================================
// DEFAULT LEAVE TYPES
// =====================================================

const defaultLeaveTypes = [
  {
    name: "Casual Leave",
    description: "Leave for personal or casual purposes",
    defaultDays: 12
  },
  {
    name: "Sick Leave",
    description: "Leave taken due to illness or medical reasons",
    defaultDays: 10
  },
  {
    name: "Earned Leave",
    description: "Earned annual leave",
    defaultDays: 15
  },
  {
    name: "Optional Leave",
    description: "Optional or restricted holiday leave",
    defaultDays: 2
  }
];

// =====================================================
// CREATE LEAVE BALANCE AUTOMATICALLY
// =====================================================

const setupEmployeeLeaveBalance = async (employeeId) => {
  const currentYear = new Date().getFullYear();

  for (const leave of defaultLeaveTypes) {

    let leaveType = await LeaveType.findOne({
      name: leave.name
    });

    if (!leaveType) {
      leaveType = await LeaveType.create({
        name: leave.name,
        description: leave.description,
        defaultDays: leave.defaultDays,
        isActive: true
      });
    }

    const existingBalance = await LeaveBalance.findOne({
      employee: employeeId,
      leaveType: leaveType._id,
      year: currentYear
    });

    if (!existingBalance) {
      await LeaveBalance.create({
        employee: employeeId,
        leaveType: leaveType._id,
        year: currentYear,
        allocated: leaveType.defaultDays,
        used: 0,
        remaining: leaveType.defaultDays
      });
    }
  }
};

// =====================================================
// REGISTER
// =====================================================

const register = async (req, res) => {

  try {

    let {
      username,
      password,
      role,
      employeeId,
      firstName,
      lastName,
      email,
      phone,
      department,
      designation,
      joiningDate
    } = req.body;

    // =================================================
    // NORMALIZE DATA
    // =================================================

    username = username?.trim();
    password = password?.trim();

    firstName = firstName?.trim();
    lastName = lastName?.trim();
    email = email?.trim().toLowerCase();

    department = department?.trim();
    designation = designation?.trim() || "";
    phone = phone?.trim() || "";

    employeeId = employeeId?.trim().toUpperCase() || "";

    // IMPORTANT
    // Manager / HR / Admin values become uppercase
    role = role
      ? role.trim().toUpperCase()
      : "EMPLOYEE";

    // =================================================
    // VALID ROLE
    // =================================================

    const allowedRoles = [
      "ADMIN",
      "HR",
      "MANAGER",
      "EMPLOYEE"
    ];

    if (!allowedRoles.includes(role)) {

      return res.status(400).json({
        message: "Invalid account role"
      });
    }

    // =================================================
    // BASIC VALIDATION
    // =================================================

    if (!username || !password) {

      return res.status(400).json({
        message: "Username and password are required"
      });
    }

    if (password.length < 6) {

      return res.status(400).json({
        message: "Password must contain at least 6 characters"
      });
    }

    if (
      !firstName ||
      !lastName ||
      !email ||
      !department ||
      !joiningDate
    ) {

      return res.status(400).json({
        message:
          "First name, last name, email, department and joining date are required"
      });
    }

    // =================================================
    // CHECK USERNAME
    // =================================================

    const existingUser = await User.findOne({
      username
    });

    if (existingUser) {

      return res.status(409).json({
        message: "Username already exists"
      });
    }

    // =================================================
    // CHECK EMAIL
    // =================================================

    const existingEmployee = await Employee.findOne({
      email
    });

    if (existingEmployee) {

      return res.status(409).json({
        message: "Email already exists"
      });
    }

    // =================================================
    // EMPLOYEE ID
    // =================================================

    let employeeCode;

    // Employee role can optionally provide ID
    if (employeeId) {

      const existingCode = await Employee.findOne({
        employeeCode: employeeId
      });

      if (existingCode) {

        return res.status(409).json({
          message: `Employee ID ${employeeId} already exists`
        });
      }

      employeeCode = employeeId;

    } else {

      // Automatically generate employee ID
      employeeCode = `EMP${Date.now()}`;
    }

    // =================================================
    // CREATE EMPLOYEE
    // =================================================

    const employee = await Employee.create({

      employeeCode,

      firstName,

      lastName,

      email,

      phone,

      department,

      designation,

      joiningDate: new Date(joiningDate),

      status: "ACTIVE"
    });

    console.log(
      `Employee created: ${employee.employeeCode}`
    );

    // =================================================
    // CREATE LEAVE BALANCE
    // =================================================

    try {

      await setupEmployeeLeaveBalance(
        employee._id
      );

    } catch (leaveError) {

      console.error(
        "Leave balance setup error:",
        leaveError.message
      );

      // Don't stop registration because of leave setup
    }

    // =================================================
    // HASH PASSWORD
    // =================================================

    const hashedPassword =
      await bcrypt.hash(password, 10);

    // =================================================
    // CREATE USER
    // =================================================

    const user = await User.create({

      username,

      password: hashedPassword,

      role,

      employeeId: employee._id,

      isActive: true
    });

    // =================================================
    // RESPONSE
    // =================================================

    return res.status(201).json({

      message: "Registration successful",

      user: {

        id: user._id,

        username: user.username,

        role: user.role,

        employeeId: user.employeeId
      },

      employee: {

        id: employee._id,

        employeeCode: employee.employeeCode,

        firstName: employee.firstName,

        lastName: employee.lastName,

        email: employee.email,

        phone: employee.phone,

        department: employee.department,

        designation: employee.designation,

        joiningDate: employee.joiningDate,

        status: employee.status
      }

    });

  } catch (error) {

    console.error(
      "REGISTER ERROR:",
      error
    );

    // MongoDB duplicate key
    if (error.code === 11000) {

      const field =
        Object.keys(
          error.keyPattern || {}
        )[0];

      return res.status(409).json({

        message:
          `${field || "Field"} already exists`
      });
    }

    return res.status(500).json({

      message: "Registration failed",

      error: error.message
    });
  }
};

// =====================================================
// LOGIN
// =====================================================

const login = async (req, res) => {

  try {

    const {
      username,
      password
    } = req.body;

    if (!username || !password) {

      return res.status(400).json({

        message:
          "Username and password are required"
      });
    }

    const user = await User.findOne({

      username: username.trim()

    }).populate("employeeId");

    if (!user) {

      return res.status(401).json({

        message:
          "Invalid username or password"
      });
    }

    if (!user.isActive) {

      return res.status(403).json({

        message:
          "User account is inactive"
      });
    }

    const passwordMatch =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!passwordMatch) {

      return res.status(401).json({

        message:
          "Invalid username or password"
      });
    }

    // =================================================
    // CREATE LEAVE BALANCE IF EMPLOYEE EXISTS
    // =================================================

    if (user.employeeId) {

      try {

        await setupEmployeeLeaveBalance(
          user.employeeId._id
        );

      } catch (error) {

        console.error(
          "Leave setup error:",
          error.message
        );
      }
    }

    // =================================================
    // JWT
    // =================================================

    const token = jwt.sign(

      {

        userId: user._id,

        username: user.username,

        role: user.role,

        employeeId:
          user.employeeId?._id || null

      },

      process.env.JWT_SECRET,

      {
        expiresIn: "1d"
      }
    );

    // =================================================
    // RESPONSE
    // =================================================

    return res.json({

      message:
        "Login successful",

      token,

      user: {

        id: user._id,

        username: user.username,

        role: user.role,

        employeeId:
          user.employeeId?._id || null,

        employeeCode:
          user.employeeId?.employeeCode || null,

        firstName:
          user.employeeId?.firstName || "",

        lastName:
          user.employeeId?.lastName || "",

        department:
          user.employeeId?.department || "",

        designation:
          user.employeeId?.designation || ""
      }
    });

  } catch (error) {

    console.error(
      "LOGIN ERROR:",
      error
    );

    return res.status(500).json({

      message: "Login failed",

      error: error.message
    });
  }
};

// =====================================================
// LINK EXISTING EMPLOYEE
// =====================================================

const linkEmployee = async (req, res) => {

  try {

    const {
      employeeCode
    } = req.body;

    if (!employeeCode) {

      return res.status(400).json({

        message:
          "Employee code is required"
      });
    }

    const employee =
      await Employee.findOne({

        employeeCode:
          employeeCode.trim().toUpperCase()

      });

    if (!employee) {

      return res.status(404).json({

        message:
          `Employee ${employeeCode} not found`
      });
    }

    const user =
      await User.findById(
        req.user.userId
      );

    if (!user) {

      return res.status(404).json({

        message:
          "User not found"
      });
    }

    user.employeeId =
      employee._id;

    await user.save();

    await setupEmployeeLeaveBalance(
      employee._id
    );

    return res.json({

      message:
        "Employee linked successfully",

      user: {

        id: user._id,

        username: user.username,

        role: user.role,

        employeeId:
          user.employeeId
      },

      employee
    });

  } catch (error) {

    console.error(
      "LINK EMPLOYEE ERROR:",
      error
    );

    return res.status(500).json({

      message:
        "Failed to link employee",

      error:
        error.message
    });
  }
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {

  register,

  login,

  linkEmployee

};