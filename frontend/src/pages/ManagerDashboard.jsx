import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Users,
  Clock,
  CheckCircle,
  XCircle,
  CalendarDays,
  LogOut,
  ClipboardList,
  Check,
  X,
  RefreshCw
} from "lucide-react";

import API from "../services/api";

import "./ManagerDashboard.css";


function ManagerDashboard() {

  const navigate = useNavigate();

  const [data, setData] = useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [actionLoading, setActionLoading] =
    useState(null);


  // =====================================================
  // LOAD DASHBOARD
  // =====================================================

  const loadDashboard = async () => {

    try {

      setLoading(true);

      setError("");

      const response =
        await API.get(
          "/manager-dashboard"
        );

      console.log(
        "Manager dashboard:",
        response.data
      );

      setData(response.data);

    } catch (err) {

      console.error(
        "Manager dashboard error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Failed to load manager dashboard"
      );

    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {

    loadDashboard();

  }, []);


  // =====================================================
  // APPROVE LEAVE
  // =====================================================

  const handleApprove = async (requestId) => {

    const confirmApprove =
      window.confirm(
        "Are you sure you want to approve this leave request?"
      );

    if (!confirmApprove) {
      return;
    }


    try {

      setActionLoading(requestId);

      await API.put(
        `/leave-requests/${requestId}/approve`,
        {
          managerComment:
            "Leave approved by manager."
        }
      );


      alert(
        "Leave approved successfully."
      );


      // Reload dashboard
      await loadDashboard();

    } catch (err) {

      console.error(
        "Approve leave error:",
        err
      );

      alert(
        err.response?.data?.message ||
        "Failed to approve leave"
      );

    } finally {

      setActionLoading(null);

    }

  };


  // =====================================================
  // REJECT LEAVE
  // =====================================================

  const handleReject = async (requestId) => {

    const confirmReject =
      window.confirm(
        "Are you sure you want to reject this leave request?"
      );

    if (!confirmReject) {
      return;
    }


    try {

      setActionLoading(requestId);

      await API.put(
        `/leave-requests/${requestId}/reject`,
        {
          managerComment:
            "Leave rejected by manager."
        }
      );


      alert(
        "Leave rejected successfully."
      );


      // Reload dashboard
      await loadDashboard();

    } catch (err) {

      console.error(
        "Reject leave error:",
        err
      );

      alert(
        err.response?.data?.message ||
        "Failed to reject leave"
      );

    } finally {

      setActionLoading(null);

    }

  };


  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {

    localStorage.removeItem(
      "token"
    );

    localStorage.removeItem(
      "user"
    );

    navigate("/");

  };


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {

    return (
      <div className="manager-loading">

        <RefreshCw
          size={24}
          className="loading-icon"
        />

        Loading manager dashboard...

      </div>
    );

  }


  // =====================================================
  // ERROR
  // =====================================================

  if (error) {

    return (
      <div className="manager-error">

        <h2>
          Unable to load dashboard
        </h2>

        <p>
          {error}
        </p>

        <button
          onClick={loadDashboard}
        >
          Try Again
        </button>

      </div>
    );

  }


  const statistics =
    data?.statistics || {};

  const teamEmployees =
    data?.teamEmployees || [];

  const leaveRequests =
    data?.leaveRequests || [];


  // =====================================================
  // UI
  // =====================================================

  return (

    <div className="manager-layout">


      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside className="manager-sidebar">

        <div className="manager-brand">

          <div className="manager-brand-icon">
            <CalendarDays size={24} />
          </div>

          <div>

            <strong>
              ELMS
            </strong>

            <span>
              Manager Portal
            </span>

          </div>

        </div>


        <div className="manager-menu-title">
          MANAGER MENU
        </div>


        <nav>

          <button
            className="manager-menu active"
          >
            <ClipboardList size={18} />
            Overview
          </button>


          <button
  className="manager-menu"
  onClick={() => navigate("/manager-attendance")}
>
  <CalendarDays size={18} />

  <span>
    Attendance
  </span>
</button>

          
        </nav>


        <button
          className="manager-logout"
          onClick={handleLogout}
        >

          <LogOut size={18} />

          Logout

        </button>

      </aside>


      {/* =================================================
          MAIN
      ================================================= */}

      <main className="manager-main">


        {/* HEADER */}

        <header className="manager-header">

          <div>

            <h1>
              Manager Overview
            </h1>

            <p>
              Manage your team and employee leave requests.
            </p>

          </div>


          <div className="manager-user">

            <div className="manager-avatar">
              M
            </div>

            <div>

              <strong>
                Manager
              </strong>

              <span>
                MANAGER
              </span>

            </div>

          </div>

        </header>


        {/* =================================================
            WELCOME
        ================================================= */}

        <section className="manager-welcome">

          <div>

            <span>
              Welcome back 👋
            </span>

            <h2>
              Hello, Manager
            </h2>

            <p>
              Review employee leave requests,
              monitor attendance and manage your team.
            </p>

          </div>

        </section>


        {/* =================================================
            STATISTICS
        ================================================= */}

        <section className="manager-stats">


          <div className="manager-card">

            <div className="manager-card-icon blue">
              <Users size={22} />
            </div>

            <span>
              Team Employees
            </span>

            <strong>
              {statistics.teamEmployees || 0}
            </strong>

            <small>
              Employees under you
            </small>

          </div>


          <div className="manager-card">

            <div className="manager-card-icon orange">
              <Clock size={22} />
            </div>

            <span>
              Pending Requests
            </span>

            <strong>
              {statistics.pendingRequests || 0}
            </strong>

            <small>
              Awaiting approval
            </small>

          </div>


          <div className="manager-card">

            <div className="manager-card-icon green">
              <CheckCircle size={22} />
            </div>

            <span>
              Approved Leaves
            </span>

            <strong>
              {statistics.approvedLeaves || 0}
            </strong>

            <small>
              Approved requests
            </small>

          </div>


          <div className="manager-card">

            <div className="manager-card-icon red">
              <XCircle size={22} />
            </div>

            <span>
              Rejected Leaves
            </span>

            <strong>
              {statistics.rejectedLeaves || 0}
            </strong>

            <small>
              Rejected requests
            </small>

          </div>

        </section>


        {/* =================================================
            MY TEAM
        ================================================= */}

        <section className="manager-section">

          <div className="section-header">

            <div>

              <h2>
                My Team
              </h2>

              <p>
                Employees assigned to you.
              </p>

            </div>

          </div>


          {teamEmployees.length === 0 ? (

            <div className="empty-state">

              <Users size={42} />

              <h3>
                No employees assigned
              </h3>

              <p>
                Employees assigned to this manager
                will appear here.
              </p>

            </div>

          ) : (

            <div className="team-table">

              <table>

                <thead>

                  <tr>

                    <th>
                      Employee ID
                    </th>

                    <th>
                      Name
                    </th>

                    <th>
                      Department
                    </th>

                    <th>
                      Designation
                    </th>

                    <th>
                      Email
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {teamEmployees.map(
                    employee => (

                      <tr
                        key={employee._id}
                      >

                        <td>
                          {employee.employeeCode}
                        </td>

                        <td>
                          {employee.firstName}{" "}
                          {employee.lastName}
                        </td>

                        <td>
                          {employee.department}
                        </td>

                        <td>
                          {employee.designation || "-"}
                        </td>

                        <td>
                          {employee.email}
                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </section>


        {/* =================================================
            LEAVE REQUESTS
        ================================================= */}

        <section className="manager-section">

          <div className="section-header">

            <div>

              <h2>
                Employee Leave Requests
              </h2>

              <p>
                Review and manage leave applications from your team.
              </p>

            </div>

            <button
              className="refresh-button"
              onClick={loadDashboard}
            >
              <RefreshCw size={16} />
              Refresh
            </button>

          </div>


          {leaveRequests.length === 0 ? (

            <div className="empty-state">

              <ClipboardList size={42} />

              <h3>
                No leave requests
              </h3>

              <p>
                Employee leave requests will appear here.
              </p>

            </div>

          ) : (

            <div className="team-table">

              <table>

                <thead>

                  <tr>

                    <th>
                      Employee
                    </th>

                    <th>
                      Leave Type
                    </th>

                    <th>
                      From
                    </th>

                    <th>
                      To
                    </th>

                    <th>
                      Status
                    </th>

                    <th>
                      Action
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {leaveRequests.map(
                    request => (

                      <tr
                        key={request._id}
                      >

                        <td>

                          <strong>
                            {request.employee?.firstName}{" "}
                            {request.employee?.lastName}
                          </strong>

                          <small className="employee-code">
                            {request.employee?.employeeCode}
                          </small>

                        </td>


                        <td>
                          {request.leaveType?.name || "-"}
                        </td>


                        <td>
                          {request.startDate
                            ? new Date(
                                request.startDate
                              ).toLocaleDateString()
                            : "-"}
                        </td>


                        <td>
                          {request.endDate
                            ? new Date(
                                request.endDate
                              ).toLocaleDateString()
                            : "-"}
                        </td>


                        {/* STATUS */}

                        <td>

                          <span
                            className={`status ${request.status?.toLowerCase()}`}
                          >
                            {request.status}
                          </span>

                        </td>


                        {/* ACTION */}

                        <td>

                          {request.status ===
                          "PENDING" ? (

                            <div className="leave-actions">

                              <button
                                className="approve-button"
                                disabled={
                                  actionLoading ===
                                  request._id
                                }
                                onClick={() =>
                                  handleApprove(
                                    request._id
                                  )
                                }
                              >

                                <Check size={15} />

                                {actionLoading ===
                                request._id
                                  ? "..."
                                  : "Approve"}

                              </button>


                              <button
                                className="reject-button"
                                disabled={
                                  actionLoading ===
                                  request._id
                                }
                                onClick={() =>
                                  handleReject(
                                    request._id
                                  )
                                }
                              >

                                <X size={15} />

                                Reject

                              </button>

                            </div>

                          ) : (

                            <span className="action-completed">

                              {request.status ===
                              "APPROVED"
                                ? "Approved"
                                : "Rejected"}

                            </span>

                          )}

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </section>


      </main>

    </div>

  );

}


export default ManagerDashboard;