import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  CalendarDays,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  ArrowLeft
} from "lucide-react";

import API from "../services/api";

import "./ManagerAttendance.css";


function ManagerAttendance() {

  const navigate = useNavigate();


  // =====================================================
  // STATE
  // =====================================================

  const [attendance, setAttendance] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  // =====================================================
  // LOAD MANAGER ATTENDANCE
  // =====================================================

  const loadAttendance = async () => {

    try {

      setLoading(true);

      setError("");


      const response =
        await API.get(
          "/attendance/manager"
        );


      console.log(
        "Manager attendance:",
        response.data
      );


      /*
        Backend returns:

        [
          {
            employee: {...},
            date: "...",
            checkIn: "09:00",
            checkOut: "18:00",
            workingHours: "9h 0m",
            status: "PRESENT",
            isLate: false
          }
        ]
      */


      if (Array.isArray(response.data)) {

        setAttendance(
          response.data
        );

      } else if (
        Array.isArray(
          response.data?.attendance
        )
      ) {

        setAttendance(
          response.data.attendance
        );

      } else {

        setAttendance([]);

      }


    } catch (err) {

      console.error(
        "Manager attendance error:",
        err
      );


      setError(
        err.response?.data?.message ||
        "Failed to load attendance"
      );


      setAttendance([]);

    } finally {

      setLoading(false);

    }

  };


  // =====================================================
  // LOAD ON PAGE OPEN
  // =====================================================

  useEffect(() => {

    loadAttendance();

  }, []);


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
  // GO TO DASHBOARD
  // =====================================================

  const goToDashboard = () => {

    navigate(
      "/manager-dashboard"
    );

  };


  // =====================================================
  // CALCULATIONS
  // =====================================================

  const total =
    attendance.length;


  const present =
    attendance.filter(
      item =>
        item.status === "PRESENT"
    ).length;


  const absent =
    attendance.filter(
      item =>
        item.status === "ABSENT"
    ).length;


  const late =
    attendance.filter(
      item =>
        item.isLate === true
    ).length;


  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (date) => {

    if (!date) {
      return "-";
    }


    try {

      return new Date(
        date
      ).toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric"
        }
      );

    } catch {

      return "-";

    }

  };


  // =====================================================
  // GET EMPLOYEE NAME
  // =====================================================

  const getEmployeeName = (
    employee
  ) => {

    if (!employee) {
      return "Unknown Employee";
    }


    const firstName =
      employee.firstName || "";


    const lastName =
      employee.lastName || "";


    const name =
      `${firstName} ${lastName}`.trim();


    return (
      name ||
      employee.employeeCode ||
      "Unknown Employee"
    );

  };


  // =====================================================
  // GET INITIAL
  // =====================================================

  const getInitial = (
    employee
  ) => {

    const name =
      getEmployeeName(
        employee
      );


    return name
      .charAt(0)
      .toUpperCase();

  };


  // =====================================================
  // STATUS CLASS
  // =====================================================

  const getStatusClass = (
    status
  ) => {

    switch (
      String(status || "")
        .toUpperCase()
    ) {

      case "PRESENT":
        return "present";

      case "ABSENT":
        return "absent";

      case "HALF_DAY":
        return "half-day";

      case "LEAVE":
        return "leave";

      default:
        return "absent";

    }

  };


  // =====================================================
  // LOADING SCREEN
  // =====================================================

  if (loading) {

    return (

      <div className="manager-attendance-loading">

        <RefreshCw
          size={24}
          className="loading-icon"
        />

        <span>
          Loading attendance...
        </span>

      </div>

    );

  }


  // =====================================================
  // PAGE
  // =====================================================

  return (

    <div className="manager-attendance-layout">


      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside className="manager-sidebar">


        {/* BRAND */}

        <div className="manager-brand">

          <div className="manager-brand-icon">

            <CalendarDays
              size={23}
            />

          </div>


          <div className="manager-brand-text">

            <strong>
              ELMS
            </strong>

            <span>
              Manager Portal
            </span>

          </div>

        </div>


        {/* MENU TITLE */}

        <div className="manager-menu-title">
          MANAGER MENU
        </div>


        {/* NAVIGATION */}

        <nav className="manager-navigation">


          {/* OVERVIEW */}

          <button
            type="button"
            className="manager-menu"
            onClick={() =>
              navigate(
                "/manager-dashboard"
              )
            }
          >

            <CalendarDays
              size={18}
            />

            <span>
              Overview
            </span>

          </button>


          {/* ATTENDANCE */}

          <button
            type="button"
            className="manager-menu active"
          >

            <CalendarDays
              size={18}
            />

            <span>
              Attendance
            </span>

          </button>


         


        </nav>


        {/* LOGOUT */}

        <button
          type="button"
          className="manager-logout"
          onClick={handleLogout}
        >

          <span>
            ⇥
          </span>

          Logout

        </button>


      </aside>


      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <main className="manager-attendance-main">


        {/* =================================================
            HEADER
        ================================================= */}

        <header className="manager-attendance-header">

          <div>

            <h1>
              Manager Attendance
            </h1>

            <p>
              Monitor attendance of employees
              assigned to you.
            </p>

          </div>


          <button
            type="button"
            className="attendance-refresh"
            onClick={loadAttendance}
          >

            <RefreshCw
              size={16}
            />

            Refresh

          </button>

        </header>


        {/* =================================================
            BACK BUTTON
        ================================================= */}

        <button
          type="button"
          className="attendance-back"
          onClick={goToDashboard}
        >

          <ArrowLeft
            size={17}
          />

          Back to Dashboard

        </button>


        {/* =================================================
            STATISTICS
        ================================================= */}

        <section className="attendance-stats">


          {/* TOTAL */}

          <div className="attendance-card">

            <div className="attendance-icon blue">

              <Users
                size={22}
              />

            </div>


            <div className="attendance-card-content">

              <span>
                Total Employees
              </span>

              <strong>
                {total}
              </strong>

              <small>
                Team members
              </small>

            </div>

          </div>


          {/* PRESENT */}

          <div className="attendance-card">

            <div className="attendance-icon green">

              <CheckCircle
                size={22}
              />

            </div>


            <div className="attendance-card-content">

              <span>
                Present
              </span>

              <strong>
                {present}
              </strong>

              <small>
                Present today
              </small>

            </div>

          </div>


          {/* ABSENT */}

          <div className="attendance-card">

            <div className="attendance-icon red">

              <XCircle
                size={22}
              />

            </div>


            <div className="attendance-card-content">

              <span>
                Absent
              </span>

              <strong>
                {absent}
              </strong>

              <small>
                Absent today
              </small>

            </div>

          </div>


          {/* LATE */}

          <div className="attendance-card">

            <div className="attendance-icon orange">

              <Clock
                size={22}
              />

            </div>


            <div className="attendance-card-content">

              <span>
                Late
              </span>

              <strong>
                {late}
              </strong>

              <small>
                Late arrivals
              </small>

            </div>

          </div>


        </section>


        {/* =================================================
            TEAM ATTENDANCE
        ================================================= */}

        <section className="attendance-section">


          {/* SECTION HEADER */}

          <div className="attendance-section-header">

            <div>

              <h2>
                Team Attendance
              </h2>

              <p>
                Today's attendance of your employees.
              </p>

            </div>


            <div className="today-date">

              {new Date().toLocaleDateString(
                "en-IN",
                {
                  day: "2-digit",
                  month: "short",
                  year: "numeric"
                }
              )}

            </div>

          </div>


          {/* =================================================
              ERROR
          ================================================= */}

          {error && (

            <div className="attendance-error">

              <XCircle
                size={18}
              />

              <span>
                {error}
              </span>

            </div>

          )}


          {/* =================================================
              EMPTY
          ================================================= */}

          {!error &&
          attendance.length === 0 ? (

            <div className="attendance-empty">

              <CalendarDays
                size={45}
              />

              <h3>
                No attendance records
              </h3>

              <p>
                Attendance records for your
                team will appear here.
              </p>

            </div>

          ) : (

            /* =================================================
               TABLE
            ================================================= */

            <div className="attendance-table-wrapper">

              <table className="attendance-table">

                <thead>

                  <tr>

                    <th>
                      Employee ID
                    </th>

                    <th>
                      Employee
                    </th>

                    <th>
                      Department
                    </th>

                    <th>
                      Date
                    </th>

                    <th>
                      Check In
                    </th>

                    <th>
                      Check Out
                    </th>

                    <th>
                      Working Hours
                    </th>

                    <th>
                      Status
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {attendance.map(
                    item => {

                      const employee =
                        item.employee || {};


                      const status =
                        String(
                          item.status || "ABSENT"
                        ).toUpperCase();


                      return (

                        <tr
                          key={
                            item._id ||
                            `${employee._id}-${item.date}`
                          }
                        >


                          {/* EMPLOYEE ID */}

                          <td>

                            <strong>
                              {
                                employee.employeeCode ||
                                "-"
                              }
                            </strong>

                          </td>


                          {/* EMPLOYEE */}

                          <td>

                            <div className="attendance-employee">

                              <div className="attendance-avatar">

                                {getInitial(
                                  employee
                                )}

                              </div>


                              <div>

                                <strong>
                                  {
                                    getEmployeeName(
                                      employee
                                    )
                                  }
                                </strong>

                              </div>

                            </div>

                          </td>


                          {/* DEPARTMENT */}

                          <td>

                            {
                              employee.department ||
                              "-"
                            }

                          </td>


                          {/* DATE */}

                          <td>

                            {formatDate(
                              item.date
                            )}

                          </td>


                          {/* CHECK IN */}

                          <td>

                            <span
                              className={
                                item.checkIn
                                  ? "time-value"
                                  : "time-empty"
                              }
                            >
                              {
                                item.checkIn ||
                                "-"
                              }
                            </span>

                          </td>


                          {/* CHECK OUT */}

                          <td>

                            <span
                              className={
                                item.checkOut
                                  ? "time-value"
                                  : "time-empty"
                              }
                            >
                              {
                                item.checkOut ||
                                "-"
                              }
                            </span>

                          </td>


                          {/* WORKING HOURS */}

                          <td>

                            {
                              item.workingHours ||
                              "-"
                            }

                          </td>


                          {/* STATUS */}

                          <td>

                            <div className="status-wrapper">

                              <span
                                className={`attendance-status ${getStatusClass(
                                  status
                                )}`}
                              >

                                {status}

                              </span>


                              {item.isLate && (
                                <span className="late-badge">
                                  LATE
                                </span>
                              )}

                            </div>

                          </td>


                        </tr>

                      );

                    }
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


export default ManagerAttendance;