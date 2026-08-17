const User = require("../models/User");
const Employee = require("../models/Employee");
const LeaveBalance = require("../models/LeaveBalance");
const LeaveRequest = require("../models/LeaveRequest");
const Attendance = require("../models/Attendance");


// =====================================================
// EMPLOYEE DASHBOARD
// GET /api/employee-dashboard
// =====================================================
const getEmployeeDashboard = async (req, res) => {
  try {

    // -------------------------------------------------
    // 1. GET LOGGED-IN USER
    // -------------------------------------------------

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }


    // -------------------------------------------------
    // 2. CHECK EMPLOYEE LINK
    // -------------------------------------------------

    if (!user.employeeId) {
      return res.status(400).json({
        message: "No employee is linked to this account"
      });
    }


    // -------------------------------------------------
    // 3. GET EMPLOYEE
    // -------------------------------------------------

    const employee = await Employee.findById(
      user.employeeId
    );

    if (!employee) {
      return res.status(404).json({
        message: "Employee record not found"
      });
    }


    // -------------------------------------------------
    // 4. CURRENT YEAR
    // -------------------------------------------------

    const currentYear =
      new Date().getFullYear();


    // -------------------------------------------------
    // 5. LEAVE BALANCES
    // -------------------------------------------------

    const balances =
      await LeaveBalance.find({
        employee: employee._id,
        year: currentYear
      })
        .populate(
          "leaveType",
          "name defaultDays"
        )
        .sort({
          createdAt: 1
        });


    // -------------------------------------------------
    // 6. TOTAL LEAVE
    // -------------------------------------------------

    const totalAllocated =
      balances.reduce(
        (total, item) =>
          total + Number(item.allocated || 0),
        0
      );


    const totalUsed =
      balances.reduce(
        (total, item) =>
          total + Number(item.used || 0),
        0
      );


    const totalRemaining =
      balances.reduce(
        (total, item) =>
          total + Number(item.remaining || 0),
        0
      );


    // -------------------------------------------------
    // 7. LEAVE REQUESTS
    // -------------------------------------------------

    const leaveRequests =
      await LeaveRequest.find({
        employee: employee._id
      })
        .populate(
          "leaveType",
          "name defaultDays"
        )
        .sort({
          createdAt: -1
        });


    // -------------------------------------------------
    // 8. PENDING REQUESTS
    // -------------------------------------------------

    const pendingRequests =
      await LeaveRequest.countDocuments({
        employee: employee._id,
        status: "PENDING"
      });


    // -------------------------------------------------
    // 9. APPROVED REQUESTS
    // -------------------------------------------------

    const approvedRequests =
      await LeaveRequest.countDocuments({
        employee: employee._id,
        status: "APPROVED"
      });


    // -------------------------------------------------
    // 10. TODAY
    // -------------------------------------------------

    const today = new Date();

    today.setHours(
      0,
      0,
      0,
      0
    );


    const tomorrow =
      new Date(today);

    tomorrow.setDate(
      tomorrow.getDate() + 1
    );


    // -------------------------------------------------
    // 11. TODAY ATTENDANCE
    // -------------------------------------------------

    const todayAttendance =
      await Attendance.findOne({
        employee: employee._id,

        date: {
          $gte: today,
          $lt: tomorrow
        }
      });


    // -------------------------------------------------
    // 12. ATTENDANCE HISTORY
    // -------------------------------------------------

    const attendanceHistory =
      await Attendance.find({
        employee: employee._id
      })
        .sort({
          date: -1
        })
        .limit(30);


    // -------------------------------------------------
    // 13. ATTENDANCE %
    // -------------------------------------------------

    const totalAttendance =
      await Attendance.countDocuments({
        employee: employee._id
      });


    const presentAttendance =
      await Attendance.countDocuments({
        employee: employee._id,
        status: "PRESENT"
      });


    const attendancePercentage =
      totalAttendance > 0
        ? Number(
            (
              presentAttendance /
              totalAttendance
            ) *
            100
          ).toFixed(2)
        : 0;


    // -------------------------------------------------
    // 14. RESPONSE
    // -------------------------------------------------

    res.status(200).json({

      employee: {

        id: employee._id,

        employeeCode:
          employee.employeeCode,

        firstName:
          employee.firstName,

        lastName:
          employee.lastName,

        fullName:
          `${employee.firstName} ${employee.lastName}`,

        email:
          employee.email,

        phone:
          employee.phone,

        department:
          employee.department,

        designation:
          employee.designation,

        joiningDate:
          employee.joiningDate
      },


      dashboard: {

        leave: {

          allocated:
            totalAllocated,

          used:
            totalUsed,

          remaining:
            totalRemaining,

          pendingRequests,

          approvedRequests
        },


        attendance: {

          percentage:
            attendancePercentage,

          today:
            todayAttendance
              ? todayAttendance.status
              : "NOT_MARKED",

          history:
            attendanceHistory
        }

      },


      balances,

      leaveRequests

    });


  } catch (error) {

    console.error(
      "Employee dashboard error:",
      error
    );


    res.status(500).json({

      message:
        "Failed to load employee dashboard",

      error:
        error.message
    });
  }
};


module.exports = {
  getEmployeeDashboard
};