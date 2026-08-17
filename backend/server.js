const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

require("dotenv").config();


// =====================================================
// ROUTES
// =====================================================

const authRoutes =
  require("./routes/authRoutes");

const employeeRoutes =
  require("./routes/employeeRoutes");

const attendanceRoutes =
  require("./routes/attendanceRoutes");

const leaveRoutes =
  require("./routes/leaveRoutes");

const holidayRoutes =
  require("./routes/holidayRoutes");

const leaveBalanceRoutes =
  require("./routes/leaveBalanceRoutes");

const reportRoutes =
  require("./routes/reportRoutes");

const dashboardRoutes =
  require("./routes/dashboardRoutes");

const employeeDashboardRoutes =
  require("./routes/employeeDashboardRoutes");

const managerDashboardRoutes =
  require("./routes/managerDashboardRoutes");

const leaveTypeRoutes =
  require("./routes/leaveTypeRoutes");

// =====================================================
// ADMIN ROUTES
// =====================================================

const adminRoutes =
  require("./routes/adminRoutes");


// =====================================================
// MODELS
// =====================================================

const LeaveType =
  require("./models/LeaveType");


// =====================================================
// APP
// =====================================================

const app = express();


// =====================================================
// MIDDLEWARE
// =====================================================

app.use(
  cors()
);

app.use(
  express.json()
);


// =====================================================
// API ROUTES
// =====================================================


// -----------------------------------------------------
// AUTHENTICATION
// -----------------------------------------------------

app.use(
  "/api/auth",
  authRoutes
);


// -----------------------------------------------------
// EMPLOYEES
// -----------------------------------------------------

app.use(
  "/api/employees",
  employeeRoutes
);


// -----------------------------------------------------
// ATTENDANCE
// -----------------------------------------------------

app.use(
  "/api/attendance",
  attendanceRoutes
);


// -----------------------------------------------------
// LEAVE REQUESTS
// -----------------------------------------------------

app.use(
  "/api/leave-requests",
  leaveRoutes
);


// -----------------------------------------------------
// HOLIDAYS
// -----------------------------------------------------

app.use(
  "/api/holidays",
  holidayRoutes
);


// -----------------------------------------------------
// LEAVE BALANCES
// -----------------------------------------------------

app.use(
  "/api/leave-balances",
  leaveBalanceRoutes
);


// -----------------------------------------------------
// REPORTS
// -----------------------------------------------------

app.use(
  "/api/reports",
  reportRoutes
);


// -----------------------------------------------------
// GENERAL DASHBOARD
// -----------------------------------------------------

app.use(
  "/api/dashboard",
  dashboardRoutes
);


// -----------------------------------------------------
// EMPLOYEE DASHBOARD
// -----------------------------------------------------

app.use(
  "/api/employee-dashboard",
  employeeDashboardRoutes
);


// -----------------------------------------------------
// MANAGER DASHBOARD
// -----------------------------------------------------

app.use(
  "/api/manager-dashboard",
  managerDashboardRoutes
);


// -----------------------------------------------------
// LEAVE TYPES
// -----------------------------------------------------

app.use(
  "/api/leave-types",
  leaveTypeRoutes
);


// =====================================================
// ADMIN
// =====================================================

app.use(
  "/api/admin",
  adminRoutes
);


// =====================================================
// TEST ROUTE
// =====================================================

app.get(
  "/",
  (req, res) => {

    res.status(200).json({

      message:
        "Employee Leave Management API is running"

    });

  }
);


// =====================================================
// DEFAULT LEAVE TYPES
// =====================================================

const createDefaultLeaveTypes =
  async () => {

    try {

      const defaultLeaveTypes = [

        {
          name: "SICK",

          description:
            "Sick leave",

          defaultDays: 12,

          isActive: true
        },

        {
          name: "CASUAL",

          description:
            "Casual leave",

          defaultDays: 12,

          isActive: true
        },

        {
          name: "EARNED",

          description:
            "Earned leave",

          defaultDays: 15,

          isActive: true
        },

        {
          name: "UNPAID",

          description:
            "Leave without pay",

          defaultDays: 0,

          isActive: true
        }

      ];


      // -----------------------------------------------
      // CREATE / UPDATE DEFAULT LEAVE TYPES
      // -----------------------------------------------

      for (
        const leaveType
        of defaultLeaveTypes
      ) {

        await LeaveType.findOneAndUpdate(

          {
            name:
              leaveType.name
          },

          leaveType,

          {
            upsert: true,

            new: true,

            setDefaultsOnInsert: true
          }

        );

      }


      console.log(
        "Default leave types checked successfully"
      );


    } catch (error) {

      console.error(

        "Failed to create default leave types:",

        error.message

      );

    }

  };


// =====================================================
// MONGODB CONNECTION
// =====================================================

if (!process.env.MONGO_URI) {

  console.error(
    "MONGO_URI is not defined in .env"
  );

  process.exit(1);

}


mongoose
  .connect(
    process.env.MONGO_URI
  )

  .then(
    async () => {

      console.log(
        "MongoDB connected successfully"
      );


      // Create default leave types
      await createDefaultLeaveTypes();

    }
  )

  .catch(
    error => {

      console.error(

        "MongoDB connection failed:",

        error.message

      );

      process.exit(1);

    }
  );


// =====================================================
// GLOBAL ERROR HANDLER
// =====================================================

app.use(
  (err, req, res, next) => {

    console.error(
      "Server error:",
      err
    );


    res.status(500).json({

      message:
        "Internal server error",

      error:
        err.message

    });

  }
);


// =====================================================
// SERVER
// =====================================================

const PORT =
  process.env.PORT || 5000;


app.listen(
  PORT,
  () => {

    console.log(
      `Server running on port ${PORT}`
    );

  }
);