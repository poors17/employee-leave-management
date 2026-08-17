const Employee = require("../models/Employee");
const LeaveRequest = require("../models/LeaveRequest");

// =====================================================
// GET MANAGER DASHBOARD
// GET /api/manager-dashboard
// =====================================================

const getManagerDashboard = async (req, res) => {
  try {
    // Logged-in manager's Employee ID
    const managerId = req.user.employeeId;

    if (!managerId) {
      return res.status(400).json({
        message: "Manager is not linked to an employee"
      });
    }

    // =================================================
    // GET TEAM MEMBERS
    // Employee.manager contains manager employee _id
    // =================================================

    const teamEmployees = await Employee.find({
      manager: managerId,
      status: "ACTIVE"
    }).select(
      "employeeCode firstName lastName email department designation joiningDate"
    );

    const teamEmployeeIds = teamEmployees.map(
      employee => employee._id
    );

    // =================================================
    // GET LEAVE REQUESTS OF TEAM
    // =================================================

    const leaveRequests = await LeaveRequest.find({
      employee: { $in: teamEmployeeIds }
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

    // =================================================
    // COUNTS
    // =================================================

    const pendingRequests = leaveRequests.filter(
      request => request.status === "PENDING"
    ).length;

    const approvedLeaves = leaveRequests.filter(
      request => request.status === "APPROVED"
    ).length;

    const rejectedLeaves = leaveRequests.filter(
      request => request.status === "REJECTED"
    ).length;

    // =================================================
    // RESPONSE
    // =================================================

    res.status(200).json({

      manager: {
        id: managerId
      },

      statistics: {
        teamEmployees: teamEmployees.length,
        pendingRequests,
        approvedLeaves,
        rejectedLeaves
      },

      teamEmployees,

      leaveRequests

    });

  } catch (error) {

    console.error(
      "Manager dashboard error:",
      error
    );

    res.status(500).json({
      message: "Failed to load manager dashboard",
      error: error.message
    });
  }
};


// =====================================================
// GET MANAGER TEAM
// =====================================================

const getMyTeam = async (req, res) => {

  try {

    const managerId = req.user.employeeId;

    if (!managerId) {

      return res.status(400).json({
        message:
          "Manager is not linked to an employee"
      });

    }

    const employees = await Employee.find({

      manager: managerId,

      status: "ACTIVE"

    }).select(
      "employeeCode firstName lastName email department designation joiningDate"
    );

    res.json(employees);

  } catch (error) {

    console.error(
      "Get team error:",
      error
    );

    res.status(500).json({
      message: "Failed to load team",
      error: error.message
    });

  }

};


module.exports = {

  getManagerDashboard,

  getMyTeam

};