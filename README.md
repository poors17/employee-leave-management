# Employee Leave & Attendance Management System

A full-stack web application designed to manage employee attendance, leave requests, leave approvals, employee records, holidays, and role-based access in a centralized platform.

## 🚀 Features

- Employee Management
- Attendance Management
- Leave Application
- Leave Approval and Rejection
- Leave Balance Management
- Holiday Management
- Manager Dashboard
- HR Dashboard
- Employee Dashboard
- Admin Dashboard
- User and Role Management
- Role-Based Access Control
- REST API Integration
- MongoDB Database Integration

## 👥 User Roles

### Employee
- View employee dashboard
- View attendance
- Mark attendance
- Apply for leave
- View leave requests
- Track leave status
- View leave balance
- View holidays

### Manager
- View manager dashboard
- View assigned team members
- Monitor team attendance
- View employee leave requests
- Approve leave requests
- Reject leave requests
- View pending, approved and rejected requests

### HR
- View HR dashboard
- Manage employees
- Assign employees to managers
- View employee information
- Monitor attendance
- Manage leave information
- View organizational reports

### Admin
- View Admin Dashboard
- Manage users
- Manage user roles
- Manage active/inactive users
- Handle system-level administration

## 🔄 Leave Workflow

Employee  
↓  
Apply Leave  
↓  
Leave Request Created  
↓  
Manager Review  
↓  
Approve / Reject  
↓  
Employee Views Leave Status

## 🕒 Attendance Workflow

Employee  
↓  
Attendance Entry / Check-In  
↓  
Attendance Record Stored  
↓  
Check-Out  
↓  
Attendance Updated  
↓  
Manager / HR Monitoring

## 🛠️ Technology Stack

### Frontend

- React.js
- React Router
- Axios
- Lucide React
- CSS
- Vite

### Backend

- Node.js
- Express.js
- REST APIs
- JWT Authentication
- Role-Based Authorization

### Database

- MongoDB
- Mongoose
- MongoDB Atlas

### Tools

- Visual Studio Code
- Postman
- Git
- GitHub

## 📁 Project Structure

employee-leave-management/

├── backend/

│   ├── controllers/

│   ├── middleware/

│   ├── models/

│   ├── routes/

│   ├── server.js

│   └── package.json

│

├── frontend/

│   ├── src/

│   │   ├── pages/

│   │   ├── services/

│   │   ├── App.jsx

│   │   ├── App.css

│   │   └── main.jsx

│   │

│   ├── package.json

│   └── vite.config.js

│

├── .gitignore

└── README.md

## 📋 Main Modules

### Authentication
- User Registration
- User Login
- JWT Authentication
- Role-Based Authorization

### Employee Management
- Create Employee
- View Employees
- Update Employee
- Delete Employee
- Assign Manager
- Employee Status Management

### Attendance Management
- Mark Attendance
- View Attendance
- Check-In
- Check-Out
- Attendance Status
- Duplicate Attendance Validation

### Leave Management
- Apply Leave
- View Leave Requests
- Leave Status Tracking
- Leave Balance
- Leave Type Management

### Leave Approval
- Manager Review
- Approve Leave
- Reject Leave
- Manager Comments
- Review Date Tracking

### Holiday Management
- Manage Holidays
- View Company Holidays

### Reports
- Attendance Reports
- Leave Reports
- Employee Information
- Dashboard Statistics

## 🗄️ Database Collections

The application uses MongoDB with Mongoose.

Main collections:

- Users
- Employees
- Attendance
- LeaveRequests
- LeaveTypes
- LeaveBalances
- Holidays

### Employee

Stores:

- Employee Code
- First Name
- Last Name
- Email
- Phone
- Department
- Designation
- Manager
- Joining Date
- Status

### Attendance

Stores:

- Employee
- Date
- Status
- Check-In
- Check-Out
- Remarks

Attendance statuses:

- PRESENT
- ABSENT
- HALF_DAY
- LEAVE

### Leave Request

Stores:

- Employee
- Leave Type
- Start Date
- End Date
- Number of Days
- Reason
- Status
- Reviewed By
- Reviewed At
- Manager Comment

Leave statuses:

- PENDING
- APPROVED
- REJECTED
- CANCELLED

## 🔐 Security

The application implements:

- JWT Authentication
- Role-Based Authorization
- Protected API Routes
- Authentication Middleware
- Authorization Middleware
- Environment Variables for Sensitive Data

Supported roles:

- EMPLOYEE
- MANAGER
- HR
- ADMIN

## 🔌 API Endpoints

### Authentication

POST /api/auth/register

POST /api/auth/login

### Employees

GET /api/employees

POST /api/employees

GET /api/employees/:id

PUT /api/employees/:id

DELETE /api/employees/:id

### Attendance

GET /api/attendance

POST /api/attendance

GET /api/attendance/my/:employeeId

PUT /api/attendance/:id

### Leave Requests

POST /api/leave-requests

GET /api/leave-requests

GET /api/leave-requests/my/:employeeId

PUT /api/leave-requests/:id/approve

PUT /api/leave-requests/:id/reject

### Other APIs

/api/holidays

/api/leave-balances

/api/leave-types

/api/reports

/api/dashboard

/api/employee-dashboard

/api/manager-dashboard

/api/admin

## 🏖️ Default Leave Types

| Leave Type | Default Days |
|------------|--------------|
| SICK | 12 |
| CASUAL | 12 |
| EARNED | 15 |
| UNPAID | 0 |

## 📊 Dashboards

### Employee Dashboard

Displays:

- Leave Balance
- Leave Used
- Pending Requests
- Attendance
- Recent Leave Requests
- Employee Information

### Manager Dashboard

Displays:

- Team Employees
- Pending Requests
- Approved Leaves
- Rejected Leaves
- Team Attendance
- Employee Leave Requests
- My Team

### HR Dashboard

Displays:

- Total Employees
- Active Employees
- Active Managers
- Assigned Employees
- Unassigned Employees
- Pending Requests
- Employee Management

### Admin Dashboard

Provides:

- User Management
- Role Management
- User Status Management
- System Administration

## ⚙️ Installation

### 1. Clone the Repository

git clone https://github.com/poors17/employee-leave-management.git

cd employee-leave-management

### 2. Backend Setup

cd backend

npm install

Create a `.env` file inside the backend folder:

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

PORT=5000

Start the backend:

npm run dev

Backend runs on:

http://localhost:5000

### 3. Frontend Setup

Open another terminal:

cd frontend

npm install

Start the frontend:

npm run dev

Frontend normally runs on:

http://localhost:5173

## 🔒 Environment Variables

Create:

backend/.env

Example:

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key

PORT=5000

Do not commit the actual `.env` file to GitHub.

Never expose:

- MongoDB username
- MongoDB password
- JWT secret
- Other sensitive credentials

## 🧪 Testing

The application can be tested using the browser and Postman.

Important test scenarios include:

- User Registration
- User Login
- Invalid Login
- Employee Creation
- Employee Update
- Employee Deletion
- Manager Assignment
- Attendance Entry
- Duplicate Attendance
- Leave Application
- Leave Request Validation
- Manager Approval
- Manager Rejection
- Unauthorized Approval
- Leave Balance
- Holiday Management
- Role-Based Access

## 🎯 Project Objective

The main objective of this project is to replace manual Excel and email-based employee attendance and leave management with a centralized web application.

The system provides:

- Centralized employee management
- Digital attendance tracking
- Online leave application
- Manager-based leave approval
- Leave balance tracking
- HR management
- Role-based access
- Administrative controls
- Dashboard-based monitoring

## 🔮 Future Enhancements

- Email Notifications
- Leave Approval Notifications
- Advanced Attendance Reports
- Department-wise Analytics
- PDF Report Generation
- Excel Report Export
- Advanced Search and Filtering
- Pagination
- Password Reset
- Profile Management
- Audit Logs

## 👩‍💻 Developer

**Poorvaja S**

Employee Leave & Attendance Management System

Built using React, Node.js, Express.js and MongoDB.

