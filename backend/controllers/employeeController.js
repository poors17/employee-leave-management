const Employee = require("../models/Employee");
const User = require("../models/User");


// =====================================================
// CREATE EMPLOYEE
// =====================================================

const createEmployee = async (req, res) => {
  try {

    const {
      employeeCode,
      firstName,
      lastName,
      email,
      phone,
      department,
      designation,
      manager,
      joiningDate,
      status
    } = req.body;


    // Required fields
    if (
      !employeeCode ||
      !firstName ||
      !lastName ||
      !email ||
      !department ||
      !joiningDate
    ) {

      return res.status(400).json({
        message:
          "Employee code, first name, last name, email, department and joining date are required"
      });

    }


    // Check employee code
    const existingCode =
      await Employee.findOne({
        employeeCode
      });

    if (existingCode) {

      return res.status(409).json({
        message:
          "Employee code already exists"
      });

    }


    // Check email
    const existingEmail =
      await Employee.findOne({
        email
      });

    if (existingEmail) {

      return res.status(409).json({
        message:
          "Employee email already exists"
      });

    }


    // Validate manager if provided
    if (manager) {

      const managerEmployee =
        await Employee.findById(manager);

      if (!managerEmployee) {

        return res.status(404).json({
          message:
            "Selected manager not found"
        });

      }

    }


    // Create employee
    const employee =
      await Employee.create({

        employeeCode,

        firstName,

        lastName,

        email,

        phone: phone || "",

        department,

        designation:
          designation || "",

        manager:
          manager || null,

        joiningDate,

        status:
          status || "ACTIVE"

      });


    // Populate manager
    const populatedEmployee =
      await Employee.findById(
        employee._id
      ).populate(
        "manager",
        "employeeCode firstName lastName department designation"
      );


    res.status(201).json({

      message:
        "Employee created successfully",

      employee:
        populatedEmployee

    });


  } catch (error) {

    console.error(
      "Create employee error:",
      error
    );

    res.status(500).json({

      message:
        "Failed to create employee",

      error:
        error.message

    });

  }
};


// =====================================================
// GET ALL EMPLOYEES
// =====================================================

const getEmployees = async (req, res) => {

  try {

    const employees =
      await Employee.find()
        .populate(
          "manager",
          "employeeCode firstName lastName department designation"
        )
        .sort({
          createdAt: -1
        });


    res.status(200).json(
      employees
    );


  } catch (error) {

    console.error(
      "Get employees error:",
      error
    );

    res.status(500).json({

      message:
        "Failed to fetch employees",

      error:
        error.message

    });

  }

};


// =====================================================
// GET ALL MANAGERS
// =====================================================
//
// Manager is identified in two ways:
//
// 1. User role = MANAGER and linked employee
// 2. Employee designation contains "MANAGER"
//
// This supports your existing JOE / CLOUD MANAGER data.
// =====================================================

const getManagers = async (req, res) => {

  try {

    // -------------------------------------------------
    // Managers from User collection
    // -------------------------------------------------

    const managerUsers =
      await User.find({
        role: "MANAGER",
        isActive: true,
        employeeId: {
          $ne: null
        }
      }).select(
        "username employeeId"
      );


    const linkedEmployeeIds =
      managerUsers
        .map(
          (user) =>
            user.employeeId
        )
        .filter(Boolean);


    // -------------------------------------------------
    // Managers from Employee designation
    // -------------------------------------------------

    const designationManagers =
      await Employee.find({

        status: "ACTIVE",

        designation: {
          $regex: "manager",
          $options: "i"
        }

      }).select(
        "employeeCode firstName lastName email phone department designation joiningDate status manager"
      );


    // -------------------------------------------------
    // Combine both
    // -------------------------------------------------

    const managerMap =
      new Map();


    // Add User-linked managers
    for (
      const employeeId
      of linkedEmployeeIds
    ) {

      const employee =
        await Employee.findById(
          employeeId
        ).select(
          "employeeCode firstName lastName email phone department designation joiningDate status manager"
        );


      if (employee) {

        managerMap.set(
          employee._id.toString(),
          employee
        );

      }

    }


    // Add designation managers
    for (
      const employee
      of designationManagers
    ) {

      managerMap.set(
        employee._id.toString(),
        employee
      );

    }


    const managers =
      Array.from(
        managerMap.values()
      );


    res.status(200).json(
      managers
    );


  } catch (error) {

    console.error(
      "Get managers error:",
      error
    );

    res.status(500).json({

      message:
        "Failed to fetch managers",

      error:
        error.message

    });

  }

};


// =====================================================
// GET EMPLOYEE BY ID
// =====================================================

const getEmployeeById = async (
  req,
  res
) => {

  try {

    const employee =
      await Employee.findById(
        req.params.id
      ).populate(
        "manager",
        "employeeCode firstName lastName department designation"
      );


    if (!employee) {

      return res.status(404).json({

        message:
          "Employee not found"

      });

    }


    res.status(200).json(
      employee
    );


  } catch (error) {

    console.error(
      "Get employee error:",
      error
    );

    res.status(500).json({

      message:
        "Failed to fetch employee",

      error:
        error.message

    });

  }

};


// =====================================================
// UPDATE EMPLOYEE
// =====================================================

const updateEmployee = async (
  req,
  res
) => {

  try {

    const employee =
      await Employee.findByIdAndUpdate(

        req.params.id,

        req.body,

        {
          new: true,
          runValidators: true
        }

      ).populate(
        "manager",
        "employeeCode firstName lastName department designation"
      );


    if (!employee) {

      return res.status(404).json({

        message:
          "Employee not found"

      });

    }


    res.status(200).json({

      message:
        "Employee updated successfully",

      employee

    });


  } catch (error) {

    console.error(
      "Update employee error:",
      error
    );

    res.status(500).json({

      message:
        "Failed to update employee",

      error:
        error.message

    });

  }

};


// =====================================================
// ASSIGN MANAGER
// =====================================================

const assignManager = async (
  req,
  res
) => {

  try {

    const employeeId =
      req.params.id;

    const {
      managerId
    } = req.body;


    if (!managerId) {

      return res.status(400).json({

        message:
          "Manager is required"

      });

    }


    // Find employee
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


    // Find manager
    const manager =
      await Employee.findById(
        managerId
      );


    if (!manager) {

      return res.status(404).json({

        message:
          "Manager not found"

      });

    }


    // Cannot assign self
    if (
      employee._id.toString() ===
      manager._id.toString()
    ) {

      return res.status(400).json({

        message:
          "Employee cannot be assigned as their own manager"

      });

    }


    // Manager must be active
    if (
      manager.status !==
      "ACTIVE"
    ) {

      return res.status(400).json({

        message:
          "Inactive employee cannot be assigned as manager"

      });

    }


    // Assign
    employee.manager =
      manager._id;


    await employee.save();


    // Populate updated employee
    const updatedEmployee =
      await Employee.findById(
        employee._id
      ).populate(
        "manager",
        "employeeCode firstName lastName department designation"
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

const removeManager = async (
  req,
  res
) => {

  try {

    const employee =
      await Employee.findById(
        req.params.id
      );


    if (!employee) {

      return res.status(404).json({

        message:
          "Employee not found"

      });

    }


    employee.manager =
      null;


    await employee.save();


    const updatedEmployee =
      await Employee.findById(
        employee._id
      ).populate(
        "manager",
        "employeeCode firstName lastName department designation"
      );


    res.status(200).json({

      message:
        "Manager removed successfully",

      employee:
        updatedEmployee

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


// =====================================================
// DELETE EMPLOYEE
// =====================================================

const deleteEmployee = async (
  req,
  res
) => {

  try {

    const employee =
      await Employee.findById(
        req.params.id
      );


    if (!employee) {

      return res.status(404).json({

        message:
          "Employee not found"

      });

    }


    // Remove this employee as manager
    await Employee.updateMany(

      {
        manager:
          employee._id
      },

      {
        $set: {
          manager: null
        }
      }

    );


    await Employee.findByIdAndDelete(
      employee._id
    );


    res.status(200).json({

      message:
        "Employee deleted successfully"

    });


  } catch (error) {

    console.error(
      "Delete employee error:",
      error
    );

    res.status(500).json({

      message:
        "Failed to delete employee",

      error:
        error.message

    });

  }

};


// =====================================================
// EXPORT
// =====================================================

module.exports = {

  createEmployee,

  getEmployees,

  getManagers,

  getEmployeeById,

  updateEmployee,

  assignManager,

  removeManager,

  deleteEmployee

};