const Employee = require("../models/Employee");

// =====================================================
// GET ALL ACTIVE EMPLOYEES
// =====================================================

const getEmployeesForAssignment = async (req, res) => {
  try {

    const employees = await Employee.find({
      status: "ACTIVE"
    })
      .select(
        "employeeCode firstName lastName email department designation manager"
      )
      .populate(
        "manager",
        "employeeCode firstName lastName"
      )
      .sort({
        firstName: 1
      });

    res.status(200).json(employees);

  } catch (error) {

    console.error(
      "Get employees for assignment error:",
      error
    );

    res.status(500).json({
      message: "Failed to fetch employees",
      error: error.message
    });

  }
};


// =====================================================
// GET ALL MANAGERS
// =====================================================

const getManagers = async (req, res) => {
  try {

    // Managers are identified by users having role MANAGER.
    // But Employee model itself does not have role.
    //
    // So we find employees whose User role is MANAGER.

    const User = require("../models/User");

    const managerUsers = await User.find({
      role: "MANAGER",
      isActive: true,
      employeeId: {
        $ne: null
      }
    }).select("employeeId");

    const managerEmployeeIds =
      managerUsers.map(
        user => user.employeeId
      );

    const managers =
      await Employee.find({
        _id: {
          $in: managerEmployeeIds
        },
        status: "ACTIVE"
      }).select(
        "employeeCode firstName lastName email department designation"
      );

    res.status(200).json(managers);

  } catch (error) {

    console.error(
      "Get managers error:",
      error
    );

    res.status(500).json({
      message: "Failed to fetch managers",
      error: error.message
    });

  }
};


// =====================================================
// ASSIGN MANAGER
// PUT /api/employees/:employeeId/assign-manager
// =====================================================

const assignManager = async (req, res) => {
  try {

    const {
      employeeId
    } = req.params;

    const {
      managerId
    } = req.body;


    // =================================================
    // VALIDATION
    // =================================================

    if (!managerId) {

      return res.status(400).json({
        message: "Manager is required"
      });

    }


    // =================================================
    // FIND EMPLOYEE
    // =================================================

    const employee =
      await Employee.findById(
        employeeId
      );

    if (!employee) {

      return res.status(404).json({
        message: "Employee not found"
      });

    }


    // =================================================
    // FIND MANAGER
    // =================================================

    const manager =
      await Employee.findById(
        managerId
      );

    if (!manager) {

      return res.status(404).json({
        message: "Manager not found"
      });

    }


    // =================================================
    // DON'T ALLOW SELF MANAGER
    // =================================================

    if (
      employee._id.toString() ===
      manager._id.toString()
    ) {

      return res.status(400).json({
        message:
          "Employee cannot be assigned as their own manager"
      });

    }


    // =================================================
    // UPDATE MANAGER
    // =================================================

    employee.manager =
      manager._id;

    await employee.save();


    // =================================================
    // RETURN UPDATED EMPLOYEE
    // =================================================

    const updatedEmployee =
      await Employee.findById(
        employee._id
      )
        .select(
          "employeeCode firstName lastName email department designation manager"
        )
        .populate(
          "manager",
          "employeeCode firstName lastName"
        );


    res.status(200).json({

      message:
        "Manager assigned successfully",

      employee:
        updatedEmployee

    });


  } catch (error) {

    console.error(
      "Assign manager error:",
      error
    );

    res.status(500).json({

      message:
        "Failed to assign manager",

      error:
        error.message

    });

  }
};


// =====================================================
// REMOVE MANAGER
// =====================================================

const removeManager = async (req, res) => {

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


    employee.manager = null;

    await employee.save();


    res.status(200).json({

      message:
        "Manager removed successfully"

    });


  } catch (error) {

    console.error(
      "Remove manager error:",
      error
    );


    res.status(500).json({

      message:
        "Failed to remove manager",

      error:
        error.message

    });

  }

};


module.exports = {

  getEmployeesForAssignment,

  getManagers,

  assignManager,

  removeManager

};