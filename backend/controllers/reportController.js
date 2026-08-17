const Employee = require("../models/Employee");
const Attendance = require("../models/Attendance");
const LeaveRequest = require("../models/LeaveRequest");


// ==========================================
// ATTENDANCE REPORT
// ==========================================
const attendanceReport = async (req, res) => {
  try {
    const month = parseInt(req.query.month) ||
      new Date().getMonth() + 1;

    const year = parseInt(req.query.year) ||
      new Date().getFullYear();

    const startDate = new Date(
      year,
      month - 1,
      1
    );

    const endDate = new Date(
      year,
      month,
      0,
      23,
      59,
      59
    );

    const employees = await Employee.find({
      status: "ACTIVE"
    });

    const report = [];

    for (const employee of employees) {

      const records = await Attendance.find({
        employee: employee._id,
        date: {
          $gte: startDate,
          $lte: endDate
        }
      });

      const total = records.length;

      const present = records.filter(
        record => record.status === "PRESENT"
      ).length;

      const absent = records.filter(
        record => record.status === "ABSENT"
      ).length;

      const halfDay = records.filter(
        record => record.status === "HALF_DAY"
      ).length;

      const leave = records.filter(
        record => record.status === "LEAVE"
      ).length;

      const attendancePercentage =
        total > 0
          ? ((present + halfDay * 0.5) / total) * 100
          : 0;

      report.push({
        employeeId: employee._id,
        employeeCode: employee.employeeCode,
        employeeName:
          `${employee.firstName} ${employee.lastName}`,
        department: employee.department,
        total,
        present,
        absent,
        halfDay,
        leave,
        attendancePercentage:
          Number(attendancePercentage.toFixed(2))
      });
    }

    res.json({
      month,
      year,
      report
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to generate attendance report",
      error: error.message
    });
  }
};


// ==========================================
// LEAVE REPORT
// ==========================================
const leaveReport = async (req, res) => {
  try {

    const requests = await LeaveRequest.find()
      .populate(
        "employee",
        "employeeCode firstName lastName department"
      )
      .populate(
        "leaveType",
        "name"
      )
      .sort({ createdAt: -1 });

    const totalRequests = requests.length;

    const approved = requests.filter(
      request => request.status === "APPROVED"
    ).length;

    const rejected = requests.filter(
      request => request.status === "REJECTED"
    ).length;

    const pending = requests.filter(
      request => request.status === "PENDING"
    ).length;

    const totalDaysTaken = requests
      .filter(request => request.status === "APPROVED")
      .reduce(
        (total, request) =>
          total + request.numberOfDays,
        0
      );

    res.json({
      totalRequests,
      approved,
      rejected,
      pending,
      totalDaysTaken,
      requests
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to generate leave report",
      error: error.message
    });
  }
};


// ==========================================
// DEPARTMENT EMPLOYEE COUNT
// ==========================================
const departmentReport = async (req, res) => {
  try {

    const employees = await Employee.find({
      status: "ACTIVE"
    });

    const departmentCounts = {};

    employees.forEach(employee => {

      const department = employee.department;

      if (!departmentCounts[department]) {
        departmentCounts[department] = 0;
      }

      departmentCounts[department]++;
    });

    const report = Object.entries(
      departmentCounts
    ).map(([department, count]) => ({
      department,
      count
    }));

    res.json(report);

  } catch (error) {
    res.status(500).json({
      message: "Failed to generate department report",
      error: error.message
    });
  }
};


module.exports = {
  attendanceReport,
  leaveReport,
  departmentReport
};