const Employee = require("../models/Employee");
const Attendance = require("../models/Attendance");
const LeaveRequest = require("../models/LeaveRequest");
const LeaveBalance = require("../models/LeaveBalance");

// =====================================================
// HR / ADMIN DASHBOARD
// =====================================================
const getDashboard = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // -----------------------------------------
    // TOTAL ACTIVE EMPLOYEES
    // -----------------------------------------
    const totalEmployees = await Employee.countDocuments({
      status: "ACTIVE"
    });

    // -----------------------------------------
    // TODAY ATTENDANCE
    // -----------------------------------------
    const attendance = await Attendance.find({
      date: {
        $gte: today,
        $lt: tomorrow
      }
    });

    const presentToday = attendance.filter(
      item => item.status === "PRESENT"
    ).length;

    const absentToday = attendance.filter(
      item => item.status === "ABSENT"
    ).length;

    const employeesOnLeave = attendance.filter(
      item => item.status === "LEAVE"
    ).length;

    // -----------------------------------------
    // PENDING LEAVE REQUESTS
    // -----------------------------------------
    const pendingLeaveRequests =
      await LeaveRequest.countDocuments({
        status: "PENDING"
      });

    // -----------------------------------------
    // ATTENDANCE %
    // -----------------------------------------
    const attendancePercentage =
      totalEmployees > 0
        ? (presentToday / totalEmployees) * 100
        : 0;

    // -----------------------------------------
    // APPROVED LEAVE DAYS
    // -----------------------------------------
    const approvedLeaves = await LeaveRequest.find({
      status: "APPROVED"
    });

    const totalLeaveDays = approvedLeaves.reduce(
      (total, leave) =>
        total + Number(leave.numberOfDays || 0),
      0
    );

    // -----------------------------------------
    // TOTAL ALLOCATED LEAVE
    // -----------------------------------------
    const totalAllocated = await LeaveBalance.aggregate([
      {
        $group: {
          _id: null,
          total: {
            $sum: "$allocated"
          }
        }
      }
    ]);

    const allocated =
      totalAllocated.length > 0
        ? totalAllocated[0].total
        : 0;

    const leaveUtilization =
      allocated > 0
        ? (totalLeaveDays / allocated) * 100
        : 0;

    res.json({
      cards: {
        totalEmployees,
        presentToday,
        absentToday,
        employeesOnLeave,
        pendingLeaveRequests,
        attendancePercentage: Number(
          attendancePercentage.toFixed(2)
        ),
        leaveUtilization: Number(
          leaveUtilization.toFixed(2)
        )
      }
    });

  } catch (error) {
    console.error("HR Dashboard error:", error);

    res.status(500).json({
      message: "Failed to load dashboard",
      error: error.message
    });
  }
};


// =====================================================
// EMPLOYEE DASHBOARD
// =====================================================
const getMyDashboard = async (req, res) => {
  try {

    // -----------------------------------------
    // GET LOGGED-IN EMPLOYEE
    // -----------------------------------------
    const employeeId = req.user.employeeId;

    if (!employeeId) {
      return res.status(400).json({
        message: "No employee is linked to this account"
      });
    }

    const employee = await Employee.findById(employeeId);

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found"
      });
    }

    // -----------------------------------------
    // CURRENT YEAR
    // -----------------------------------------
    const currentYear = new Date().getFullYear();

    // -----------------------------------------
    // LEAVE BALANCES
    // -----------------------------------------
    const leaveBalances = await LeaveBalance.find({
      employee: employeeId,
      year: currentYear
    }).populate(
      "leaveType",
      "name defaultDays"
    );

    let totalAllocated = 0;
    let totalUsed = 0;
    let totalRemaining = 0;

    const leaveOverview = leaveBalances.map(balance => {

      const allocated = Number(balance.allocated || 0);
      const used = Number(balance.used || 0);

      const remaining =
        balance.remaining !== undefined
          ? Number(balance.remaining)
          : allocated - used;

      totalAllocated += allocated;
      totalUsed += used;
      totalRemaining += remaining;

      return {
        id: balance._id,
        leaveType: balance.leaveType
          ? balance.leaveType.name
          : "Leave",
        allocated,
        used,
        remaining
      };
    });

    // -----------------------------------------
    // ALL EMPLOYEE LEAVE REQUESTS
    // -----------------------------------------
    const leaveRequests = await LeaveRequest.find({
      employee: employeeId
    })
      .populate(
        "leaveType",
        "name defaultDays"
      )
      .sort({
        createdAt: -1
      });

    // -----------------------------------------
    // PENDING REQUESTS
    // -----------------------------------------
    const pendingRequests =
      leaveRequests.filter(
        leave => leave.status === "PENDING"
      ).length;

    // -----------------------------------------
    // ATTENDANCE
    // -----------------------------------------
    const attendanceRecords =
      await Attendance.find({
        employee: employeeId
      }).sort({
        date: -1
      });

    const totalAttendance =
      attendanceRecords.length;

    const presentAttendance =
      attendanceRecords.filter(
        item => item.status === "PRESENT"
      ).length;

    const attendancePercentage =
      totalAttendance > 0
        ? (presentAttendance / totalAttendance) * 100
        : 0;

    // -----------------------------------------
    // RECENT LEAVE REQUESTS
    // -----------------------------------------
    const recentRequests =
      leaveRequests.slice(0, 5).map(leave => ({
        id: leave._id,
        leaveType: leave.leaveType
          ? leave.leaveType.name
          : "Leave",
        startDate: leave.startDate,
        endDate: leave.endDate,
        numberOfDays: leave.numberOfDays,
        reason: leave.reason,
        status: leave.status,
        createdAt: leave.createdAt
      }));

    // -----------------------------------------
    // EMPLOYEE INFO
    // -----------------------------------------
    res.json({

      employee: {
        id: employee._id,
        employeeCode: employee.employeeCode,
        firstName: employee.firstName,
        lastName: employee.lastName,
        department: employee.department,
        email: employee.email
      },

      cards: {

        leaveBalance: totalRemaining,

        leaveUsed: totalUsed,

        pendingRequests,

        attendancePercentage: Number(
          attendancePercentage.toFixed(2)
        )

      },

      leaveOverview: {
        totalAllocated,
        totalUsed,
        totalRemaining,

        utilization:
          totalAllocated > 0
            ? Number(
                (
                  (totalUsed / totalAllocated) *
                  100
                ).toFixed(2)
              )
            : 0,

        types: leaveOverview
      },

      recentRequests,

      attendance: {
        total: totalAttendance,
        present: presentAttendance,
        absent:
          attendanceRecords.filter(
            item => item.status === "ABSENT"
          ).length,
        leave:
          attendanceRecords.filter(
            item => item.status === "LEAVE"
          ).length
      }

    });

  } catch (error) {

    console.error(
      "Employee Dashboard error:",
      error
    );

    res.status(500).json({
      message: "Failed to load employee dashboard",
      error: error.message
    });
  }
};


module.exports = {
  getDashboard,
  getMyDashboard
};