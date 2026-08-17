const LeaveBalance = require("../models/LeaveBalance");
const Employee = require("../models/Employee");
const LeaveType = require("../models/LeaveType");


// =====================================================
// GET ALL LEAVE BALANCES
// =====================================================

const getLeaveBalances = async (req, res) => {
  try {

    const balances =
      await LeaveBalance.find()
        .populate(
          "employee",
          "employeeCode firstName lastName department"
        )
        .populate(
          "leaveType",
          "name defaultDays"
        )
        .sort({
          year: -1
        });

    res.status(200).json(balances);

  } catch (error) {

    console.error(
      "Get leave balances error:",
      error
    );

    res.status(500).json({
      message:
        "Failed to fetch leave balances",
      error:
        error.message
    });
  }
};


// =====================================================
// GET BALANCES FOR ONE EMPLOYEE
// =====================================================

const getEmployeeBalances = async (req, res) => {
  try {

    const {
      employeeId
    } = req.params;


    const employee =
      await Employee.findById(
        employeeId
      );


    if (!employee) {

      return res.status(404).json({
        message:
          "Employee not found"
      });
    }


    const currentYear =
      new Date().getFullYear();


    const balances =
      await LeaveBalance.find({

        employee:
          employeeId,

        year:
          currentYear

      })
        .populate(
          "leaveType",
          "name description defaultDays"
        )
        .sort({
          createdAt: 1
        });


    res.status(200).json({

      employee: {

        id:
          employee._id,

        employeeCode:
          employee.employeeCode,

        name:
          `${employee.firstName} ${employee.lastName}`.trim(),

        department:
          employee.department,

        designation:
          employee.designation

      },

      year:
        currentYear,

      balances

    });


  } catch (error) {

    console.error(
      "Get employee balances error:",
      error
    );

    res.status(500).json({

      message:
        "Failed to fetch employee leave balances",

      error:
        error.message

    });
  }
};


// =====================================================
// CREATE LEAVE BALANCE
// =====================================================

const createLeaveBalance = async (req, res) => {
  try {

    const {
      employee,
      leaveType,
      year,
      allocated
    } = req.body;


    if (
      !employee ||
      !leaveType ||
      !year ||
      allocated === undefined
    ) {

      return res.status(400).json({

        message:
          "Employee, leave type, year and allocated days are required"

      });
    }


    const employeeExists =
      await Employee.findById(
        employee
      );


    if (!employeeExists) {

      return res.status(404).json({
        message:
          "Employee not found"
      });
    }


    const leaveTypeExists =
      await LeaveType.findById(
        leaveType
      );


    if (!leaveTypeExists) {

      return res.status(404).json({
        message:
          "Leave type not found"
      });
    }


    const existingBalance =
      await LeaveBalance.findOne({

        employee,
        leaveType,
        year

      });


    if (existingBalance) {

      return res.status(409).json({

        message:
          "Leave balance already exists"

      });
    }


    const balance =
      await LeaveBalance.create({

        employee,

        leaveType,

        year,

        allocated:
          Number(allocated),

        used:
          0,

        remaining:
          Number(allocated)

      });


    const populatedBalance =
      await LeaveBalance.findById(
        balance._id
      )
        .populate(
          "employee",
          "employeeCode firstName lastName department"
        )
        .populate(
          "leaveType",
          "name defaultDays"
        );


    res.status(201).json({

      message:
        "Leave balance created successfully",

      balance:
        populatedBalance

    });


  } catch (error) {

    console.error(
      "Create leave balance error:",
      error
    );


    res.status(500).json({

      message:
        "Failed to create leave balance",

      error:
        error.message

    });
  }
};


// =====================================================
// UPDATE LEAVE BALANCE
// =====================================================

const updateLeaveBalance = async (req, res) => {
  try {

    const {
      id
    } = req.params;


    const {
      allocated,
      used
    } = req.body;


    const balance =
      await LeaveBalance.findById(
        id
      );


    if (!balance) {

      return res.status(404).json({

        message:
          "Leave balance not found"

      });
    }


    if (
      allocated !== undefined
    ) {

      balance.allocated =
        Number(allocated);

    }


    if (
      used !== undefined
    ) {

      balance.used =
        Number(used);

    }


    if (
      balance.used >
      balance.allocated
    ) {

      return res.status(400).json({

        message:
          "Used leave cannot exceed allocated leave"

      });
    }


    balance.remaining =
      balance.allocated -
      balance.used;


    await balance.save();


    const updatedBalance =
      await LeaveBalance.findById(
        id
      )
        .populate(
          "employee",
          "employeeCode firstName lastName department"
        )
        .populate(
          "leaveType",
          "name defaultDays"
        );


    res.status(200).json({

      message:
        "Leave balance updated successfully",

      balance:
        updatedBalance

    });


  } catch (error) {

    console.error(
      "Update leave balance error:",
      error
    );


    res.status(500).json({

      message:
        "Failed to update leave balance",

      error:
        error.message

    });
  }
};


// =====================================================
// AUTOMATIC BALANCE CREATION
// =====================================================

const createEmployeeLeaveBalances = async (
  employeeId
) => {

  const currentYear =
    new Date().getFullYear();


  const leaveTypes =
    await LeaveType.find({
      isActive: true
    });


  for (
    const leaveType
    of leaveTypes
  ) {

    const existingBalance =
      await LeaveBalance.findOne({

        employee:
          employeeId,

        leaveType:
          leaveType._id,

        year:
          currentYear

      });


    if (!existingBalance) {

      await LeaveBalance.create({

        employee:
          employeeId,

        leaveType:
          leaveType._id,

        year:
          currentYear,

        allocated:
          leaveType.defaultDays,

        used:
          0,

        remaining:
          leaveType.defaultDays

      });
    }
  }
};


// =====================================================
// EXPORT
// =====================================================

module.exports = {

  getLeaveBalances,

  getEmployeeBalances,

  createLeaveBalance,

  updateLeaveBalance,

  createEmployeeLeaveBalances

};