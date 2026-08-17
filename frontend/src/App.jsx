import "./App.css";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";


// =====================================================
// AUTH
// =====================================================

import Login from "./pages/Login";
import Register from "./pages/Register";


// =====================================================
// EMPLOYEE
// =====================================================

import Dashboard from "./pages/Dashboard";
import Attendance from "./pages/Attendance";
import LeaveRequests from "./pages/LeaveRequests";
import ApplyLeave from "./pages/ApplyLeave";
import LeaveBalance from "./pages/LeaveBalance";
import Holidays from "./pages/Holidays";


// =====================================================
// MANAGER
// =====================================================

import ManagerDashboard from "./pages/ManagerDashboard";
import ManagerAttendance from "./pages/ManagerAttendance";


// =====================================================
// HR
// =====================================================

import HRDashboard from "./pages/HRDashboard";


// =====================================================
// ADMIN
// =====================================================

import AdminDashboard from "./pages/AdminDashboard";


// =====================================================
// APP
// =====================================================

function App() {

  return (

    <BrowserRouter>

      <Routes>


        {/* =================================================
            AUTHENTICATION
        ================================================= */}

        <Route
          path="/"
          element={
            <Login />
          }
        />


        <Route
          path="/register"
          element={
            <Register />
          }
        />


        {/* =================================================
            EMPLOYEE WORKSPACE
        ================================================= */}

        <Route
          path="/dashboard"
          element={
            <Dashboard />
          }
        />


        <Route
          path="/attendance"
          element={
            <Attendance />
          }
        />


        <Route
          path="/leave-requests"
          element={
            <LeaveRequests />
          }
        />


        <Route
          path="/apply-leave"
          element={
            <ApplyLeave />
          }
        />


        <Route
          path="/leave-balance"
          element={
            <LeaveBalance />
          }
        />


        <Route
          path="/holidays"
          element={
            <Holidays />
          }
        />


        {/* =================================================
            MANAGER WORKSPACE
        ================================================= */}

        <Route
          path="/manager-dashboard"
          element={
            <ManagerDashboard />
          }
        />


        <Route
          path="/manager-attendance"
          element={
            <ManagerAttendance />
          }
        />


        {/* =================================================
            HR WORKSPACE
        ================================================= */}

        <Route
          path="/hr-dashboard"
          element={
            <HRDashboard />
          }
        />


        {/* =================================================
            ADMIN WORKSPACE
        ================================================= */}

        <Route
          path="/admin-dashboard"
          element={
            <AdminDashboard />
          }
        />


        {/* =================================================
            UNKNOWN URL
        ================================================= */}

        <Route
          path="*"
          element={
            <Navigate
              to="/"
              replace
            />
          }
        />


      </Routes>

    </BrowserRouter>

  );

}


export default App;