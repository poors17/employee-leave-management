const Attendance = require("../models/Attendance");
const Employee = require("../models/Employee");
const mongoose = require("mongoose");


// =====================================================
// HELPER - GET LOGGED IN EMPLOYEE / MANAGER
// =====================================================

const getLoggedInEmployee = async (req) => {

  let employeeId =
    req.user?.employeeId ||
    req.user?.employee ||
    req.user?.employee_id ||
    req.user?.id ||
    req.user?._id;

  // ---------------------------------------------
  // If employee ID is available
  // ---------------------------------------------

  if (
    employeeId &&
    mongoose.Types.ObjectId.isValid(employeeId)
  ) {

    const employee =
      await Employee.findById(employeeId);

    if (employee) {
      return employee;
    }
  }


  // ---------------------------------------------
  // Try email
  // ---------------------------------------------

  const email =
    req.user?.email ||
    req.user?.username;

  if (email) {

    const employee =
      await Employee.findOne({
        email: String(email).toLowerCase()
      });

    if (employee) {
      return employee;
    }
  }


  return null;
};


// =====================================================
// HELPER - CALCULATE WORKING HOURS
// =====================================================

const calculateWorkingHours = (
  checkIn,
  checkOut
) => {

  if (!checkIn || !checkOut) {
    return null;
  }

  try {

    const parseTime = (time) => {

      const parts =
        String(time).split(":");

      if (parts.length < 2) {
        return null;
      }

      const hours =
        parseInt(parts[0], 10);

      const minutes =
        parseInt(parts[1], 10);

      if (
        Number.isNaN(hours) ||
        Number.isNaN(minutes)
      ) {
        return null;
      }

      return (
        hours * 60 +
        minutes
      );
    };


    const start =
      parseTime(checkIn);

    const end =
      parseTime(checkOut);


    if (
      start === null ||
      end === null
    ) {
      return null;
    }


    let difference =
      end - start;


    // Overnight shift
    if (difference < 0) {
      difference += 24 * 60;
    }


    const hours =
      Math.floor(difference / 60);

    const minutes =
      difference % 60;


    return `${hours}h ${minutes}m`;

  } catch (error) {

    return null;
  }
};


// =====================================================
// HELPER - CHECK WHETHER ARRIVAL IS LATE
// Default: after 09:15 AM
// =====================================================

const isLateArrival = (checkIn) => {

  if (!checkIn) {
    return false;
  }

  const parts =
    String(checkIn).split(":");

  if (parts.length < 2) {
    return false;
  }

  const hours =
    parseInt(parts[0], 10);

  const minutes =
    parseInt(parts[1], 10);


  if (
    Number.isNaN(hours) ||
    Number.isNaN(minutes)
  ) {
    return false;
  }


  const totalMinutes =
    hours * 60 + minutes;

  const lateAfter =
    9 * 60 + 15;


  return totalMinutes > lateAfter;
};


// =====================================================
// MARK ATTENDANCE
// =====================================================

const markAttendance = async (req, res) => {

  try {

    const {
      employee,
      date,
      status,
      checkIn,
      checkOut,
      remarks
    } = req.body;


    if (
      !employee ||
      !date ||
      !status
    ) {

      return res.status(400).json({
        message:
          "Employee, date and status are required"
      });

    }


    if (
      !mongoose.Types.ObjectId.isValid(employee)
    ) {

      return res.status(400).json({
        message:
          "Invalid employee ID"
      });

    }


    const employeeExists =
      await Employee.findById(employee);


    if (!employeeExists) {

      return res.status(404).json({
        message:
          "Employee not found"
      });

    }


    const attendanceDate =
      new Date(date);


    // ---------------------------------------------
    // Normalize date
    // ---------------------------------------------

    attendanceDate.setHours(
      0,
      0,
      0,
      0
    );


    const existingAttendance =
      await Attendance.findOne({
        employee,
        date: attendanceDate
      });


    if (existingAttendance) {

      return res.status(409).json({
        message:
          "Attendance already exists for this employee on this date"
      });

    }


    const attendance =
      await Attendance.create({

        employee,

        date: attendanceDate,

        status,

        checkIn,

        checkOut,

        remarks

      });


    const populatedAttendance =
      await Attendance.findById(
        attendance._id
      )
        .populate(
          "employee",
          "employeeCode firstName lastName department designation email"
        );


    res.status(201).json({

      message:
        "Attendance marked successfully",

      attendance:
        populatedAttendance

    });


  } catch (error) {

    console.error(
      "Attendance error:",
      error
    );


    res.status(500).json({

      message:
        "Failed to mark attendance",

      error:
        error.message

    });

  }

};


// =====================================================
// GET ALL ATTENDANCE
// HR / MANAGER / ADMIN
// =====================================================

const getAttendance = async (req, res) => {

  try {

    const attendance =
      await Attendance.find()

        .populate(
          "employee",
          "employeeCode firstName lastName department designation email"
        )

        .sort({
          date: -1
        });


    const result =
      attendance.map(item => ({

        ...item.toObject(),

        workingHours:
          calculateWorkingHours(
            item.checkIn,
            item.checkOut
          ),

        isLate:
          isLateArrival(
            item.checkIn
          )

      }));


    res.status(200).json({
      attendance: result
    });


  } catch (error) {

    console.error(
      "Get attendance error:",
      error
    );


    res.status(500).json({

      message:
        "Failed to fetch attendance",

      error:
        error.message

    });

  }

};


// =====================================================
// GET MY ATTENDANCE
// EMPLOYEE
// =====================================================

const getMyAttendance = async (
  req,
  res
) => {

  try {

    const {
      employeeId
    } = req.params;


    if (!employeeId) {

      return res.status(400).json({

        message:
          "Employee ID is required"

      });

    }


    if (
      !mongoose.Types.ObjectId.isValid(
        employeeId
      )
    ) {

      return res.status(400).json({

        message:
          "Invalid employee ID"

      });

    }


    const employee =
      await Employee.findById(
        employeeId
      ).select(
        "employeeCode firstName lastName department designation email"
      );


    if (!employee) {

      return res.status(404).json({

        message:
          "Employee not found"

      });

    }


    const attendance =
      await Attendance.find({

        employee:
          employeeId

      })

        .populate(
          "employee",
          "employeeCode firstName lastName department designation email"
        )

        .sort({
          date: -1
        });


    const result =
      attendance.map(item => ({

        ...item.toObject(),

        workingHours:
          calculateWorkingHours(
            item.checkIn,
            item.checkOut
          ),

        isLate:
          isLateArrival(
            item.checkIn
          )

      }));


    res.status(200).json({

      employee: {

        id:
          employee._id,

        employeeCode:
          employee.employeeCode,

        firstName:
          employee.firstName,

        lastName:
          employee.lastName,

        name:
          `${employee.firstName} ${employee.lastName || ""}`
            .trim(),

        department:
          employee.department,

        designation:
          employee.designation,

        email:
          employee.email

      },

      attendance:
        result

    });


  } catch (error) {

    console.error(
      "Get employee attendance error:",
      error
    );


    res.status(500).json({

      message:
        "Failed to fetch employee attendance",

      error:
        error.message

    });

  }

};


// =====================================================
// MANAGER ATTENDANCE
// =====================================================
// GET /api/attendance/manager
//
// Shows attendance of employees whose
// Employee.manager === logged-in manager
// =====================================================

const getManagerAttendance = async (
  req,
  res
) => {

  try {

    // ---------------------------------------------
    // Find logged-in manager
    // ---------------------------------------------

    const manager =
      await getLoggedInEmployee(req);


    if (!manager) {

      return res.status(401).json({

        message:
          "Manager employee record not found"

      });

    }


    // ---------------------------------------------
    // Get employees assigned to manager
    // ---------------------------------------------

    const teamEmployees =
      await Employee.find({

        manager:
          manager._id,

        status:
          "ACTIVE"

      })

        .select(
          "employeeCode firstName lastName department designation email manager status"
        )

        .sort({
          firstName: 1
        });


    // ---------------------------------------------
    // Today
    // ---------------------------------------------

    const startOfDay =
      new Date();

    startOfDay.setHours(
      0,
      0,
      0,
      0
    );


    const endOfDay =
      new Date();

    endOfDay.setHours(
      23,
      59,
      59,
      999
    );


    // ---------------------------------------------
    // Get today's attendance
    // ---------------------------------------------

    const employeeIds =
      teamEmployees.map(
        employee =>
          employee._id
      );


    const attendanceRecords =
      await Attendance.find({

        employee: {
          $in:
            employeeIds
        },

        date: {
          $gte:
            startOfDay,

          $lte:
            endOfDay
        }

      })

        .populate(
          "employee",
          "employeeCode firstName lastName department designation email"
        );


    // ---------------------------------------------
    // Create attendance map
    // ---------------------------------------------

    const attendanceMap =
      new Map();


    attendanceRecords.forEach(
      record => {

        attendanceMap.set(
          String(
            record.employee._id
          ),
          record
        );

      }
    );


    // ---------------------------------------------
    // Build manager attendance
    // ---------------------------------------------

    const managerAttendance =
      teamEmployees.map(
        employee => {

          const record =
            attendanceMap.get(
              String(
                employee._id
              )
            );


          // ---------------------------------------
          // No attendance marked
          // ---------------------------------------

          if (!record) {

            return {

              _id:
                `absent-${employee._id}`,

              employee: {

                _id:
                  employee._id,

                employeeCode:
                  employee.employeeCode,

                firstName:
                  employee.firstName,

                lastName:
                  employee.lastName,

                department:
                  employee.department,

                designation:
                  employee.designation,

                email:
                  employee.email

              },

              date:
                startOfDay,

              checkIn:
                null,

              checkOut:
                null,

              workingHours:
                null,

              status:
                "ABSENT",

              isLate:
                false

            };

          }


          // ---------------------------------------
          // Attendance exists
          // ---------------------------------------

          return {

            ...record.toObject(),

            workingHours:
              calculateWorkingHours(
                record.checkIn,
                record.checkOut
              ),

            isLate:
              isLateArrival(
                record.checkIn
              )

          };

        }
      );


    // ---------------------------------------------
    // Return array directly
    // because ManagerAttendance.jsx expects
    // response.data
    // ---------------------------------------------

    res.status(200).json(
      managerAttendance
    );


  } catch (error) {

    console.error(
      "Manager attendance error:",
      error
    );


    res.status(500).json({

      message:
        "Failed to fetch manager attendance",

      error:
        error.message

    });

  }

};


// =====================================================
// UPDATE ATTENDANCE
// =====================================================

const updateAttendance = async (
  req,
  res
) => {

  try {

    const attendance =
      await Attendance.findByIdAndUpdate(

        req.params.id,

        req.body,

        {
          new: true,
          runValidators: true
        }

      )

        .populate(
          "employee",
          "employeeCode firstName lastName department designation email"
        );


    if (!attendance) {

      return res.status(404).json({

        message:
          "Attendance record not found"

      });

    }


    res.status(200).json({

      message:
        "Attendance updated successfully",

      attendance

    });


  } catch (error) {

    console.error(
      "Update attendance error:",
      error
    );


    res.status(500).json({

      message:
        "Failed to update attendance",

      error:
        error.message

    });

  }

};


// =====================================================
// EXPORT
// =====================================================

module.exports = {

  markAttendance,

  getAttendance,

  getMyAttendance,

  getManagerAttendance,

  updateAttendance

};