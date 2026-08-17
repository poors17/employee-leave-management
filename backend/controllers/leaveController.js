const mongoose = require("mongoose");

const LeaveRequest = require("../models/LeaveRequest");
const LeaveBalance = require("../models/LeaveBalance");
const Employee = require("../models/Employee");
const LeaveType = require("../models/LeaveType");


// =====================================================
// DEFAULT LEAVE TYPES
// =====================================================

const DEFAULT_LEAVE_TYPES = {

  CASUAL: {
    name: "CASUAL",
    description: "For personal or short-term needs",
    defaultDays: 12
  },

  SICK: {
    name: "SICK",
    description: "For illness or medical reasons",
    defaultDays: 12
  },

  EARNED: {
    name: "EARNED",
    description: "Planned leave from available balance",
    defaultDays: 15
  },

  EMERGENCY: {
    name: "EMERGENCY",
    description: "For unexpected emergencies",
    defaultDays: 5
  },

  MATERNITY: {
    name: "MATERNITY",
    description: "Leave for maternity purposes",
    defaultDays: 90
  },

  PATERNITY: {
    name: "PATERNITY",
    description: "Leave for paternity purposes",
    defaultDays: 15
  },

  LOP: {
    name: "LOP",
    description: "Leave without pay",
    defaultDays: 365
  }

};


// =====================================================
// APPLY LEAVE
// =====================================================

const applyLeave = async (req, res) => {

  try {

    console.log("=================================");
    console.log("APPLY LEAVE REQUEST");
    console.log("Body:", req.body);
    console.log("=================================");


    const {
      employee,
      leaveType,
      startDate,
      endDate,
      reason
    } = req.body;


    // =================================================
    // VALIDATION
    // =================================================

    if (
      !employee ||
      !leaveType ||
      !startDate ||
      !endDate ||
      !reason
    ) {

      return res.status(400).json({

        message:
          "All leave fields are required"

      });

    }


    // =================================================
    // FIND EMPLOYEE
    // =================================================

    let employeeData = null;


    // MongoDB ObjectId

    if (
      mongoose.isValidObjectId(
        employee
      )
    ) {

      employeeData =
        await Employee.findById(
          employee
        );

    }


    // Employee Code

    if (!employeeData) {

      employeeData =
        await Employee.findOne({

          employeeCode:
            employee
              .trim()
              .toUpperCase()

        });

    }


    if (!employeeData) {

      return res.status(404).json({

        message:
          "Employee not found"

      });

    }


    console.log(
      "Employee:",
      employeeData.employeeCode,
      employeeData._id
    );


    // =================================================
    // FIND / CREATE LEAVE TYPE
    // =================================================

    let leaveTypeData = null;


    const leaveTypeCode =
      leaveType
        .trim()
        .toUpperCase();


    // Check ObjectId

    if (
      mongoose.isValidObjectId(
        leaveTypeCode
      )
    ) {

      leaveTypeData =
        await LeaveType.findById(
          leaveTypeCode
        );

    }


    // Check name

    if (!leaveTypeData) {

      leaveTypeData =
        await LeaveType.findOne({

          name:
            leaveTypeCode

        });

    }


    // =================================================
    // AUTOMATICALLY CREATE LEAVE TYPE
    // =================================================

    if (!leaveTypeData) {

      const defaultType =
        DEFAULT_LEAVE_TYPES[
          leaveTypeCode
        ];


      if (!defaultType) {

        return res.status(400).json({

          message:
            `Invalid leave type: ${leaveType}`

        });

      }


      leaveTypeData =
        await LeaveType.create({

          name:
            defaultType.name,

          description:
            defaultType.description,

          defaultDays:
            defaultType.defaultDays,

          isActive:
            true

        });


      console.log(
        "New leave type created:",
        leaveTypeData.name
      );

    }


    console.log(
      "Leave Type:",
      leaveTypeData.name,
      leaveTypeData._id
    );


    // =================================================
    // DATE VALIDATION
    // =================================================

    const start =
      new Date(startDate);

    const end =
      new Date(endDate);


    if (
      isNaN(start.getTime()) ||
      isNaN(end.getTime())
    ) {

      return res.status(400).json({

        message:
          "Invalid leave dates"

      });

    }


    start.setHours(
      0,
      0,
      0,
      0
    );

    end.setHours(
      0,
      0,
      0,
      0
    );


    if (start > end) {

      return res.status(400).json({

        message:
          "Start date cannot be after end date"

      });

    }


    // =================================================
    // CALCULATE NUMBER OF DAYS
    // =================================================

    const difference =
      end.getTime() -
      start.getTime();


    const numberOfDays =
      Math.floor(
        difference /
        (1000 * 60 * 60 * 24)
      ) + 1;


    console.log(
      "Number of Days:",
      numberOfDays
    );


    // =================================================
    // YEAR
    // =================================================

    const year =
      start.getFullYear();


    // =================================================
    // FIND / CREATE LEAVE BALANCE
    // =================================================

    let leaveBalance =
      await LeaveBalance.findOne({

        employee:
          employeeData._id,

        leaveType:
          leaveTypeData._id,

        year

      });


    // =================================================
    // AUTOMATICALLY CREATE BALANCE
    // =================================================

    if (!leaveBalance) {

      const allocated =
        leaveTypeData.defaultDays || 0;


      leaveBalance =
        await LeaveBalance.create({

          employee:
            employeeData._id,

          leaveType:
            leaveTypeData._id,

          year,

          allocated,

          used: 0,

          remaining:
            allocated

        });


      console.log(
        "Leave balance created automatically:",
        allocated
      );

    }


    // =================================================
    // CALCULATE REMAINING
    // =================================================

    const allocated =
      leaveBalance.allocated || 0;

    const used =
      leaveBalance.used || 0;

    const remaining =
      allocated - used;


    // =================================================
    // CHECK SUFFICIENT BALANCE
    // =================================================

    if (
      leaveTypeCode !== "LOP" &&
      remaining < numberOfDays
    ) {

      return res.status(400).json({

        message:
          "Insufficient leave balance",

        available:
          remaining,

        requested:
          numberOfDays

      });

    }


    // =================================================
    // CHECK OVERLAPPING LEAVE
    // =================================================

    const existingLeave =
      await LeaveRequest.findOne({

        employee:
          employeeData._id,

        status: {
          $in: [
            "PENDING",
            "APPROVED"
          ]
        },

        startDate: {
          $lte: end
        },

        endDate: {
          $gte: start
        }

      });


    if (existingLeave) {

      return res.status(400).json({

        message:
          "You already have a leave request for these dates"

      });

    }


    // =================================================
    // CREATE LEAVE REQUEST
    // =================================================

    const leaveRequest =
      await LeaveRequest.create({

        employee:
          employeeData._id,

        leaveType:
          leaveTypeData._id,

        startDate:
          start,

        endDate:
          end,

        numberOfDays:
          numberOfDays,

        reason:
          reason.trim(),

        status:
          "PENDING"

      });


    // =================================================
    // POPULATE RESPONSE
    // =================================================

    const populatedLeaveRequest =
      await LeaveRequest
        .findById(
          leaveRequest._id
        )

        .populate(
          "employee",
          "employeeCode firstName lastName department designation"
        )

        .populate(
          "leaveType",
          "name description"
        );


    console.log(
      "Leave request created:",
      leaveRequest._id
    );


    // =================================================
    // SUCCESS
    // =================================================

    return res.status(201).json({

      message:
        "Leave request submitted successfully",

      leaveRequest:
        populatedLeaveRequest

    });


  } catch (error) {

    console.error(
      "================================="
    );

    console.error(
      "APPLY LEAVE ERROR"
    );

    console.error(error);

    console.error(
      "Message:",
      error.message
    );

    console.error(
      "================================="
    );


    // Duplicate LeaveType

    if (
      error.code === 11000
    ) {

      try {

        const leaveTypeCode =
          req.body.leaveType
            .trim()
            .toUpperCase();


        const leaveTypeData =
          await LeaveType.findOne({

            name:
              leaveTypeCode

          });


        if (leaveTypeData) {

          return res.status(500).json({

            message:
              "Leave type already exists. Please try again."

          });

        }

      } catch (e) {

        console.error(e);

      }

    }


    return res.status(500).json({

      message:
        "Failed to apply leave",

      error:
        error.message

    });

  }

};


// =====================================================
// GET ALL LEAVE REQUESTS
// =====================================================

const getLeaveRequests = async (
  req,
  res
) => {

  try {

    const requests =
      await LeaveRequest.find()

        .populate(
          "employee",
          "employeeCode firstName lastName department designation"
        )

        .populate(
          "leaveType",
          "name description"
        )

        .sort({
          createdAt: -1
        });


    return res.json(
      requests
    );


  } catch (error) {

    console.error(
      "Get leave requests error:",
      error
    );


    return res.status(500).json({

      message:
        "Failed to fetch leave requests",

      error:
        error.message

    });

  }

};


// =====================================================
// GET MY LEAVE REQUESTS
// =====================================================

const getMyLeaveRequests = async (
  req,
  res
) => {

  try {

    const {
      employeeId
    } = req.params;


    let employeeData = null;


    // MongoDB ObjectId

    if (
      mongoose.isValidObjectId(
        employeeId
      )
    ) {

      employeeData =
        await Employee.findById(
          employeeId
        );

    }


    // Employee Code

    if (!employeeData) {

      employeeData =
        await Employee.findOne({

          employeeCode:
            employeeId
              .trim()
              .toUpperCase()

        });

    }


    if (!employeeData) {

      return res.status(404).json({

        message:
          "Employee not found"

      });

    }


    const requests =
      await LeaveRequest.find({

        employee:
          employeeData._id

      })

        .populate(
          "employee",
          "employeeCode firstName lastName department designation"
        )

        .populate(
          "leaveType",
          "name description"
        )

        .sort({
          createdAt: -1
        });


    return res.json(
      requests
    );


  } catch (error) {

    console.error(
      "Get my leave requests error:",
      error
    );


    return res.status(500).json({

      message:
        "Failed to fetch employee leave requests",

      error:
        error.message

    });

  }

};


// =====================================================
// APPROVE LEAVE
// =====================================================

const approveLeave = async (
  req,
  res
) => {

  try {

    const {
      id
    } = req.params;


    console.log(
      "================================="
    );

    console.log(
      "APPROVE LEAVE"
    );

    console.log(
      "Leave Request ID:",
      id
    );

    console.log(
      "Logged-in User:",
      req.user
    );

    console.log(
      "================================="
    );


    // =================================================
    // FIND LEAVE REQUEST
    // =================================================

    const leaveRequest =
      await LeaveRequest.findById(
        id
      );


    if (!leaveRequest) {

      return res.status(404).json({

        message:
          "Leave request not found"

      });

    }


    // =================================================
    // ONLY PENDING CAN BE APPROVED
    // =================================================

    if (
      leaveRequest.status !==
      "PENDING"
    ) {

      return res.status(400).json({

        message:
          `Leave request is already ${leaveRequest.status}`

      });

    }


    // =================================================
    // FIND MANAGER EMPLOYEE
    // =================================================

    let managerEmployee = null;


    if (
      req.user &&
      req.user.employeeId
    ) {

      managerEmployee =
        await Employee.findById(
          req.user.employeeId
        );

    }


    // =================================================
    // MANAGER TEAM VALIDATION
    // =================================================

    if (
      req.user &&
      req.user.role ===
      "MANAGER"
    ) {

      if (!managerEmployee) {

        return res.status(403).json({

          message:
            "Manager employee profile not found"

        });

      }


      const employee =
        await Employee.findById(
          leaveRequest.employee
        );


      if (!employee) {

        return res.status(404).json({

          message:
            "Employee associated with leave request not found"

        });

      }


      // Employee must belong to manager

      if (
        !employee.manager ||
        employee.manager.toString() !==
        managerEmployee._id.toString()
      ) {

        return res.status(403).json({

          message:
            "You can only approve leave requests from your team"

        });

      }

    }


    // =================================================
    // FIND LEAVE BALANCE
    // =================================================

    const year =
      new Date(
        leaveRequest.startDate
      ).getFullYear();


    let leaveBalance =
      await LeaveBalance.findOne({

        employee:
          leaveRequest.employee,

        leaveType:
          leaveRequest.leaveType,

        year

      });


    // =================================================
    // IF BALANCE DOES NOT EXIST
    // CREATE IT
    // =================================================

    if (!leaveBalance) {

      const leaveType =
        await LeaveType.findById(
          leaveRequest.leaveType
        );


      if (!leaveType) {

        return res.status(404).json({

          message:
            "Leave type not found"

        });

      }


      const allocated =
        leaveType.defaultDays || 0;


      leaveBalance =
        await LeaveBalance.create({

          employee:
            leaveRequest.employee,

          leaveType:
            leaveRequest.leaveType,

          year,

          allocated,

          used: 0,

          remaining:
            allocated

        });

    }


    // =================================================
    // FIND LEAVE TYPE
    // =================================================

    const leaveType =
      await LeaveType.findById(
        leaveRequest.leaveType
      );


    if (!leaveType) {

      return res.status(404).json({

        message:
          "Leave type not found"

      });

    }


    // =================================================
    // LOP
    // =================================================

    const isLOP =
      leaveType.name ===
      "LOP";


    // =================================================
    // CHECK BALANCE
    // =================================================

    const remaining =
      (leaveBalance.allocated || 0) -
      (leaveBalance.used || 0);


    if (
      !isLOP &&
      remaining <
      leaveRequest.numberOfDays
    ) {

      return res.status(400).json({

        message:
          "Insufficient leave balance",

        available:
          remaining,

        requested:
          leaveRequest.numberOfDays

      });

    }


    // =================================================
    // UPDATE BALANCE
    // =================================================

    if (!isLOP) {

      leaveBalance.used =
        (leaveBalance.used || 0) +
        leaveRequest.numberOfDays;


      leaveBalance.remaining =
        (leaveBalance.allocated || 0) -
        leaveBalance.used;


      await leaveBalance.save();

    }


    // =================================================
    // UPDATE LEAVE REQUEST
    // =================================================

    leaveRequest.status =
      "APPROVED";


    leaveRequest.reviewedBy =
      managerEmployee
        ? managerEmployee._id
        : null;


    leaveRequest.reviewedAt =
      new Date();


    leaveRequest.managerComment =
      req.body?.managerComment ||
      "Approved by manager";


    await leaveRequest.save();


    // =================================================
    // GET UPDATED REQUEST
    // =================================================

    const updatedRequest =
      await LeaveRequest
        .findById(
          leaveRequest._id
        )

        .populate(
          "employee",
          "employeeCode firstName lastName department designation"
        )

        .populate(
          "leaveType",
          "name description"
        );


    // =================================================
    // SUCCESS
    // =================================================

    return res.status(200).json({

      message:
        "Leave approved successfully",

      leaveRequest:
        updatedRequest

    });


  } catch (error) {

    console.error(
      "Approve leave error:",
      error
    );


    return res.status(500).json({

      message:
        "Failed to approve leave",

      error:
        error.message

    });

  }

};


// =====================================================
// REJECT LEAVE
// =====================================================

const rejectLeave = async (
  req,
  res
) => {

  try {

    const {
      id
    } = req.params;


    console.log(
      "================================="
    );

    console.log(
      "REJECT LEAVE"
    );

    console.log(
      "Leave Request ID:",
      id
    );

    console.log(
      "Logged-in User:",
      req.user
    );

    console.log(
      "================================="
    );


    // =================================================
    // FIND LEAVE REQUEST
    // =================================================

    const leaveRequest =
      await LeaveRequest.findById(
        id
      );


    if (!leaveRequest) {

      return res.status(404).json({

        message:
          "Leave request not found"

      });

    }


    // =================================================
    // ONLY PENDING CAN BE REJECTED
    // =================================================

    if (
      leaveRequest.status !==
      "PENDING"
    ) {

      return res.status(400).json({

        message:
          `Leave request is already ${leaveRequest.status}`

      });

    }


    // =================================================
    // FIND MANAGER EMPLOYEE
    // =================================================

    let managerEmployee = null;


    if (
      req.user &&
      req.user.employeeId
    ) {

      managerEmployee =
        await Employee.findById(
          req.user.employeeId
        );

    }


    // =================================================
    // MANAGER TEAM VALIDATION
    // =================================================

    if (
      req.user &&
      req.user.role ===
      "MANAGER"
    ) {

      if (!managerEmployee) {

        return res.status(403).json({

          message:
            "Manager employee profile not found"

        });

      }


      const employee =
        await Employee.findById(
          leaveRequest.employee
        );


      if (!employee) {

        return res.status(404).json({

          message:
            "Employee associated with leave request not found"

        });

      }


      // Employee must belong to manager

      if (
        !employee.manager ||
        employee.manager.toString() !==
        managerEmployee._id.toString()
      ) {

        return res.status(403).json({

          message:
            "You can only reject leave requests from your team"

        });

      }

    }


    // =================================================
    // UPDATE LEAVE REQUEST
    // =================================================

    leaveRequest.status =
      "REJECTED";


    leaveRequest.reviewedBy =
      managerEmployee
        ? managerEmployee._id
        : null;


    leaveRequest.reviewedAt =
      new Date();


    leaveRequest.managerComment =
      req.body?.managerComment ||
      "Rejected by manager";


    await leaveRequest.save();


    // =================================================
    // GET UPDATED REQUEST
    // =================================================

    const updatedRequest =
      await LeaveRequest
        .findById(
          leaveRequest._id
        )

        .populate(
          "employee",
          "employeeCode firstName lastName department designation"
        )

        .populate(
          "leaveType",
          "name description"
        );


    // =================================================
    // SUCCESS
    // =================================================

    return res.status(200).json({

      message:
        "Leave rejected successfully",

      leaveRequest:
        updatedRequest

    });


  } catch (error) {

    console.error(
      "Reject leave error:",
      error
    );


    return res.status(500).json({

      message:
        "Failed to reject leave",

      error:
        error.message

    });

  }

};


// =====================================================
// EXPORT
// =====================================================

module.exports = {

  applyLeave,

  getLeaveRequests,

  getMyLeaveRequests,

  approveLeave,

  rejectLeave

};