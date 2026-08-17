import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  CalendarDays,
  ClipboardList,
  Clock,
  CheckCircle,
  LogOut,
  User,
  Briefcase
} from "lucide-react";

import API from "../services/api";

import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================================
  // LOAD REAL DATA FROM MONGODB THROUGH API
  // =====================================================

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/employee-dashboard");

      setData(response.data);

    } catch (error) {
      console.error(
        "Dashboard loading error:",
        error
      );

      setError(
        error.response?.data?.message ||
        "Unable to load dashboard"
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/");
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loader"></div>

        <p>
          Loading your dashboard...
        </p>
      </div>
    );
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (error) {
    return (
      <div className="dashboard-error">
        <div className="error-box">

          <h2>
            Unable to load dashboard
          </h2>

          <p>
            {error}
          </p>

          <button onClick={loadDashboard}>
            Try Again
          </button>

        </div>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  // =====================================================
  // DATA FROM BACKEND
  // =====================================================

  const employee = data.employee;

  const dashboard = data.dashboard;

  const balances = data.balances || [];

  const leaveRequests = data.leaveRequests || [];

  // =====================================================
  // MAIN UI
  // =====================================================

  return (
    <div className="dashboard-page">

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside className="sidebar">

        {/* BRAND */}
        <div className="sidebar-brand">

          <div className="sidebar-logo">
            <CalendarDays size={22} />
          </div>

          <div>
            <strong>
              ELMS
            </strong>

            <small>
              Employee Portal
            </small>
          </div>

        </div>


        {/* MENU TITLE */}
        <div className="menu-title">
          MAIN MENU
        </div>


        {/* =================================================
            NAVIGATION
        ================================================= */}

        <nav>

          {/* OVERVIEW */}

          <button
            type="button"
            className="menu-item active"
            onClick={() =>
              navigate("/dashboard")
            }
          >
            <ClipboardList size={18} />

            <span>
              Overview
            </span>
          </button>


          {/* ATTENDANCE */}

          <button
            type="button"
            className="menu-item"
            onClick={() =>
              navigate("/attendance")
            }
          >
            <Clock size={18} />

            <span>
              Attendance
            </span>
          </button>


          {/* LEAVE REQUESTS */}

          <button
            type="button"
            className="menu-item"
            onClick={() =>
              navigate("/leave-requests")
            }
          >
            <ClipboardList size={18} />

            <span>
              Leave Requests
            </span>
          </button>


          {/* LEAVE BALANCE */}

          <button
            type="button"
            className="menu-item"
            onClick={() =>
              navigate("/leave-balance")
            }
          >
            <CalendarDays size={18} />

            <span>
              Leave Balance
            </span>
          </button>


          {/* HOLIDAYS */}

          <button
            type="button"
            className="menu-item"
            onClick={() =>
              navigate("/holidays")
            }
          >
            <CalendarDays size={18} />

            <span>
              Holidays
            </span>
          </button>


          {/* PROFILE */}

          <button
            type="button"
            className="menu-item"
            onClick={() =>
              navigate("/profile")
            }
          >
            <User size={18} />

            <span>
              Profile
            </span>
          </button>

        </nav>


        {/* =================================================
            SIDEBAR BOTTOM
        ================================================= */}

        <div className="sidebar-bottom">

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />

            <span>
              Logout
            </span>
          </button>

        </div>

      </aside>


      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <main className="dashboard-main">


        {/* =================================================
            HEADER
        ================================================= */}

        <header className="dashboard-header">

          <div>

            <h1>
              Overview
            </h1>

            <p>
              Here's what's happening with your account.
            </p>

          </div>


          {/* EMPLOYEE MINI PROFILE */}

          <div className="employee-mini">

            <div className="avatar">

              {employee.firstName
                ?.charAt(0)
                ?.toUpperCase()}

            </div>


            <div>

              <strong>
                {employee.firstName}
              </strong>

              <small>
                {employee.designation}
              </small>

            </div>

          </div>

        </header>


        {/* =================================================
            WELCOME CARD
        ================================================= */}

        <section className="welcome-card">

          <div>

            <span>
              Welcome back 👋
            </span>

            <h2>
              Hello, {employee.firstName}
            </h2>

            <p>
              Manage your attendance,
              leave requests and employee
              activities from your dashboard.
            </p>

          </div>


          <div className="welcome-icon">

            <Briefcase size={52} />

          </div>

        </section>


        {/* =================================================
            EMPLOYEE INFORMATION
        ================================================= */}

        <section className="employee-info">

          {/* EMPLOYEE ID */}

          <div>

            <small>
              Employee ID
            </small>

            <strong>
              {employee.employeeCode}
            </strong>

          </div>


          {/* DEPARTMENT */}

          <div>

            <small>
              Department
            </small>

            <strong>
              {employee.department}
            </strong>

          </div>


          {/* DESIGNATION */}

          <div>

            <small>
              Designation
            </small>

            <strong>
              {employee.designation}
            </strong>

          </div>


          {/* EMAIL */}

          <div>

            <small>
              Email
            </small>

            <strong>
              {employee.email}
            </strong>

          </div>

        </section>


        {/* =================================================
            STAT CARDS
        ================================================= */}

        <section className="stats-grid">


          {/* LEAVE BALANCE */}

          <div className="stat-card">

            <div className="stat-icon blue">
              <CalendarDays size={20} />
            </div>

            <span>
              Leave Balance
            </span>

            <strong>
              {dashboard.leave.remaining}
            </strong>

            <small>
              days remaining
            </small>

          </div>


          {/* LEAVE USED */}

          <div className="stat-card">

            <div className="stat-icon purple">
              <ClipboardList size={20} />
            </div>

            <span>
              Leave Used
            </span>

            <strong>
              {dashboard.leave.used}
            </strong>

            <small>
              days taken
            </small>

          </div>


          {/* PENDING REQUESTS */}

          <div className="stat-card">

            <div className="stat-icon orange">
              <Clock size={20} />
            </div>

            <span>
              Pending Requests
            </span>

            <strong>
              {dashboard.leave.pendingRequests}
            </strong>

            <small>
              awaiting approval
            </small>

          </div>


          {/* ATTENDANCE */}

          <div className="stat-card">

            <div className="stat-icon green">
              <CheckCircle size={20} />
            </div>

            <span>
              Attendance
            </span>

            <strong>
              {dashboard.attendance.percentage}%
            </strong>

            <small>
              current attendance
            </small>

          </div>

        </section>


        {/* =================================================
            LOWER SECTION
        ================================================= */}

        <section className="dashboard-grid">


          {/* =================================================
              LEAVE BALANCE
          ================================================= */}

          <div className="dashboard-card">

            <div className="card-header">

              <div>

                <h3>
                  Leave Balance
                </h3>

                <p>
                  Your current leave distribution
                </p>

              </div>

            </div>


            {balances.length === 0 ? (

              <div className="empty-state">

                <CalendarDays size={30} />

                <p>
                  No leave balance configured.
                </p>

              </div>

            ) : (

              <div className="balance-list">

                {balances.map(
                  (balance) => (

                    <div
                      className="balance-row"
                      key={balance._id}
                    >

                      <div>

                        <strong>

                          {balance.leaveType?.name ||
                            "Leave"}

                        </strong>

                        <small>

                          {balance.used} used
                          {" / "}
                          {balance.allocated} allocated

                        </small>

                      </div>


                      <div className="balance-number">

                        <strong>
                          {balance.remaining}
                        </strong>

                        <small>
                          remaining
                        </small>

                      </div>

                    </div>

                  )
                )}

              </div>

            )}

          </div>


          {/* =================================================
              RECENT LEAVE REQUESTS
          ================================================= */}

          <div className="dashboard-card">

            <div className="card-header">

              <div>

                <h3>
                  Recent Leave Requests
                </h3>

                <p>
                  Your latest requests
                </p>

              </div>


              <button
                type="button"
                onClick={() =>
                  navigate("/leave-requests")
                }
              >
                View all
              </button>

            </div>


            {leaveRequests.length === 0 ? (

              <div className="empty-state">

                <ClipboardList size={30} />

                <p>
                  No leave requests yet.
                </p>

              </div>

            ) : (

              <div className="request-list">

                {leaveRequests
                  .slice(0, 4)
                  .map(
                    (request) => (

                      <div
                        className="request-row"
                        key={request._id}
                      >

                        <div>

                          <strong>

                            {request.leaveType?.name ||
                              "Leave"}

                          </strong>

                          <small>

                            {new Date(
                              request.startDate
                            ).toLocaleDateString()}

                            {" → "}

                            {new Date(
                              request.endDate
                            ).toLocaleDateString()}

                          </small>

                        </div>


                        <span
                          className={
                            `status ${request.status.toLowerCase()}`
                          }
                        >
                          {request.status}
                        </span>

                      </div>

                    )
                  )}

              </div>

            )}

          </div>

        </section>


        {/* =================================================
            QUICK ACTIONS
        ================================================= */}

        <section className="quick-actions">

          <h3>
            Quick Actions
          </h3>


          <div className="quick-grid">


            {/* APPLY LEAVE */}

            <button
              type="button"
              onClick={() =>
                navigate("/leave-requests")
              }
            >

              <ClipboardList size={20} />

              <div>

                <strong>
                  Apply Leave
                </strong>

                <small>
                  Submit a new leave request
                </small>

              </div>

            </button>


            {/* MARK ATTENDANCE */}

            <button
              type="button"
              onClick={() =>
                navigate("/attendance")
              }
            >

              <Clock size={20} />

              <div>

                <strong>
                  Mark Attendance
                </strong>

                <small>
                  Record today's attendance
                </small>

              </div>

            </button>


            {/* VIEW HOLIDAYS */}

            <button
              type="button"
              onClick={() =>
                navigate("/holidays")
              }
            >

              <CalendarDays size={20} />

              <div>

                <strong>
                  View Holidays
                </strong>

                <small>
                  Check upcoming holidays
                </small>

              </div>

            </button>

          </div>

        </section>

      </main>

    </div>
  );
}

export default Dashboard;