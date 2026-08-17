const LeaveType = require("../models/LeaveType");

const createDefaultLeaveTypes = async () => {

  const defaultLeaveTypes = [

    {
      name: "SICK",
      description: "Sick leave",
      defaultDays: 12,
      isActive: true
    },

    {
      name: "CASUAL",
      description: "Casual leave",
      defaultDays: 12,
      isActive: true
    },

    {
      name: "EARNED",
      description: "Earned leave",
      defaultDays: 15,
      isActive: true
    },

    {
      name: "UNPAID",
      description: "Leave without pay",
      defaultDays: 0,
      isActive: true
    }
  ];

  for (const leaveType of defaultLeaveTypes) {

    await LeaveType.findOneAndUpdate(

      {
        name: leaveType.name
      },

      leaveType,

      {
        upsert: true,
        new: true
      }

    );
  }

  console.log(
    "Default leave types created successfully"
  );
};


module.exports = createDefaultLeaveTypes;