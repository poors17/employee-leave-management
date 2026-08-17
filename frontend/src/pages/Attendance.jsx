import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Umbrella,
  TrendingUp,
  CalendarDays,
  Clock3,
  LogIn,
  LogOut,
  ClipboardList,
} from "lucide-react";

import API from "../services/api";

function Attendance() {
  const navigate = useNavigate();

  const [attendance, setAttendance] = useState([]);
  const [employee, setEmployee] = useState(null);

  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =====================================================
  // GET LOGGED-IN EMPLOYEE
  // =====================================================

  const getLoggedInEmployeeId = () => {
    try {
      const userData =
        localStorage.getItem("user");

      if (!userData) {
        return null;
      }

      const user = JSON.parse(userData);

      return (
        user.employeeId ||
        user.employee?._id ||
        user.employee?._id
      );
    } catch (error) {
      console.error(
        "User data error:",
        error
      );

      return null;
    }
  };


  // =====================================================
  // DATE HELPERS
  // =====================================================

  const getTodayString = () => {
    const today = new Date();

    const year =
      today.getFullYear();

    const month =
      String(
        today.getMonth() + 1
      ).padStart(2, "0");

    const day =
      String(
        today.getDate()
      ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };


  const formatDate = (date) => {
    if (!date) {
      return "-";
    }

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };


  const formatTime = (date) => {
    if (!date) {
      return "-";
    }

    return new Date(date).toLocaleTimeString(
      "en-IN",
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  };


  // =====================================================
  // LOAD ATTENDANCE
  // =====================================================

  const loadAttendance = async () => {
    try {
      setLoading(true);
      setError("");

      const employeeId =
        getLoggedInEmployeeId();

      if (!employeeId) {
        setError(
          "Employee information not found. Please login again."
        );

        setLoading(false);
        return;
      }


      // -------------------------------------------------
      // GET EMPLOYEE ATTENDANCE
      // -------------------------------------------------

      const response =
        await API.get(
          `/attendance/my/${employeeId}`
        );


      const result =
        response.data;


      let records = [];

      if (Array.isArray(result)) {
        records = result;
      } else if (
        Array.isArray(result.attendance)
      ) {
        records = result.attendance;
      } else if (
        Array.isArray(result.records)
      ) {
        records = result.records;
      }


      setAttendance(records);


      // -------------------------------------------------
      // GET EMPLOYEE DETAILS FROM POPULATED ATTENDANCE
      // -------------------------------------------------

      if (
        records.length > 0 &&
        records[0].employee
      ) {
        setEmployee(
          records[0].employee
        );
      } else {
        // Try to get employee information
        // from localStorage
        try {
          const user =
            JSON.parse(
              localStorage.getItem("user")
            );

          if (user?.employee) {
            setEmployee(
              user.employee
            );
          }
        } catch (error) {
          console.log(error);
        }
      }

    } catch (error) {
      console.error(
        "Attendance loading error:",
        error
      );

      setError(
        error.response?.data?.message ||
        "Failed to load attendance"
      );

    } finally {
      setLoading(false);
    }
  };


  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    loadAttendance();
  }, []);


  // =====================================================
  // TODAY'S RECORD
  // =====================================================

  const todayRecord = useMemo(() => {

    const today =
      getTodayString();

    return attendance.find(
      (record) => {

        if (!record.date) {
          return false;
        }

        const recordDate =
          new Date(record.date);

        const year =
          recordDate.getFullYear();

        const month =
          String(
            recordDate.getMonth() + 1
          ).padStart(2, "0");

        const day =
          String(
            recordDate.getDate()
          ).padStart(2, "0");

        return (
          `${year}-${month}-${day}` ===
          today
        );
      }
    );

  }, [attendance]);


  // =====================================================
  // STATISTICS
  // =====================================================

  const statistics = useMemo(() => {

    let present = 0;
    let absent = 0;
    let leave = 0;


    attendance.forEach(
      (record) => {

        const status =
          String(
            record.status || ""
          ).toUpperCase();


        if (
          status === "PRESENT"
        ) {
          present++;
        }


        if (
          status === "ABSENT"
        ) {
          absent++;
        }


        if (
          status === "LEAVE"
        ) {
          leave++;
        }

      }
    );


    const workingDays =
      present + absent;


    const percentage =
      workingDays > 0
        ? Math.round(
            (present /
              workingDays) *
              100
          )
        : 0;


    return {
      present,
      absent,
      leave,
      percentage,
    };

  }, [attendance]);


  // =====================================================
  // CHECK IN
  // =====================================================

  const handleCheckIn = async () => {

    try {

      setCheckingIn(true);
      setError("");
      setSuccess("");


      const employeeId =
        getLoggedInEmployeeId();


      if (!employeeId) {

        setError(
          "Employee information not found. Please login again."
        );

        return;

      }


      // Check if today's record already exists
      if (todayRecord) {

        setError(
          "Today's attendance is already marked."
        );

        return;

      }


      await API.post(
        "/attendance",
        {
          employee:
            employeeId,

          date:
            new Date(),

          status:
            "PRESENT",

          checkIn:
            new Date(),

          remarks:
            "Attendance marked by employee",
        }
      );


      setSuccess(
        "Check-in successful!"
      );


      await loadAttendance();


    } catch (error) {

      console.error(
        "Check-in error:",
        error
      );


      setError(
        error.response?.data?.message ||
        "Failed to check in"
      );

    } finally {

      setCheckingIn(false);

    }

  };


  // =====================================================
  // CHECK OUT
  // =====================================================

  const handleCheckOut = async () => {

    try {

      setCheckingOut(true);
      setError("");
      setSuccess("");


      if (!todayRecord) {

        setError(
          "Please check in first."
        );

        return;

      }


      if (todayRecord.checkOut) {

        setError(
          "You have already checked out today."
        );

        return;

      }


      await API.put(
        `/attendance/${todayRecord._id}`,
        {
          checkOut:
            new Date(),
        }
      );


      setSuccess(
        "Check-out successful!"
      );


      await loadAttendance();


    } catch (error) {

      console.error(
        "Check-out error:",
        error
      );


      setError(
        error.response?.data?.message ||
        "Failed to check out"
      );

    } finally {

      setCheckingOut(false);

    }

  };


  // =====================================================
  // STATUS STYLE
  // =====================================================

  const getStatusStyle = (status) => {

    const value =
      String(
        status || ""
      ).toUpperCase();


    if (value === "PRESENT") {

      return {
        background: "#dcfce7",
        color: "#15803d",
      };

    }


    if (value === "ABSENT") {

      return {
        background: "#fee2e2",
        color: "#dc2626",
      };

    }


    if (value === "LEAVE") {

      return {
        background: "#fff7ed",
        color: "#ea580c",
      };

    }


    return {
      background: "#f1f5f9",
      color: "#64748b",
    };

  };


  // =====================================================
  // EMPLOYEE NAME
  // =====================================================

  const employeeName =
    employee
      ? `${employee.firstName || ""} ${
          employee.lastName || ""
        }`.trim()
      : "POORVAJA S";


  const employeeCode =
    employee?.employeeCode ||
    "EMP002";


  const department =
    employee?.department ||
    "IT";


  const designation =
    employee?.designation ||
    "CLOUD SUPPORT";


  // =====================================================
  // UI
  // =====================================================

  return (

    <div
      style={{
        minHeight: "100vh",
        background:
          "#f4f7fb",
        padding:
          "28px 32px",
        fontFamily:
          "Inter, Arial, sans-serif",
        color: "#0f172a",
      }}
    >

      {/* =================================================
          HEADER
      ================================================= */}

      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          alignItems: "center",
          marginBottom: "24px",
        }}
      >

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >

          <button
            onClick={() =>
              navigate("/dashboard")
            }
            style={{
              width: "44px",
              height: "44px",
              border:
                "1px solid #dbe4f0",
              background: "#fff",
              borderRadius: "10px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#0f172a",
            }}
          >
            <ArrowLeft size={21} />
          </button>


          <div>

            <h1
              style={{
                margin: 0,
                fontSize: "30px",
                fontWeight: 750,
                letterSpacing:
                  "-0.5px",
              }}
            >
              Attendance
            </h1>

            <p
              style={{
                margin:
                  "5px 0 0",
                color: "#64748b",
                fontSize: "14px",
              }}
            >
              Track and view your attendance
              history.
            </p>

          </div>

        </div>


        <button
          onClick={loadAttendance}
          disabled={loading}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding:
              "10px 17px",
            background: "#fff",
            border:
              "1px solid #d7e0ec",
            borderRadius: "9px",
            color: "#2563eb",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <RefreshCw
            size={16}
            style={{
              animation:
                loading
                  ? "spin 1s linear infinite"
                  : "none",
            }}
          />

          Refresh
        </button>

      </div>


      {/* =================================================
          EMPLOYEE BANNER
      ================================================= */}

      <div
        style={{
          background:
            "linear-gradient(110deg, #1e2f68, #2864df)",
          borderRadius: "16px",
          padding:
            "27px 28px",
          color: "#fff",
          marginBottom: "20px",
          boxShadow:
            "0 10px 30px rgba(37,99,235,0.16)",
        }}
      >

        <div
          style={{
            display: "flex",
            justifyContent:
              "space-between",
            alignItems: "center",
          }}
        >

          <div>

            <div
              style={{
                fontSize: "12px",
                opacity: 0.75,
                fontWeight: 500,
                marginBottom: "7px",
              }}
            >
              EMPLOYEE ATTENDANCE
            </div>

            <div
              style={{
                fontSize: "22px",
                fontWeight: 750,
              }}
            >
              {employeeName.toUpperCase()}
            </div>

            <div
              style={{
                marginTop: "5px",
                fontSize: "13px",
                opacity: 0.85,
              }}
            >
              {department}
              {" • "}
              {designation}
            </div>

          </div>


          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "50%",
              background:
                "rgba(255,255,255,0.16)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            {employeeName
              .charAt(0)
              .toUpperCase()}
          </div>

        </div>


        <div
          style={{
            height: "1px",
            background:
              "rgba(255,255,255,0.16)",
            margin:
              "20px 0",
          }}
        />


        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "1fr 1fr 1fr",
            gap: "20px",
          }}
        >

          <div>

            <div
              style={{
                fontSize: "11px",
                opacity: 0.7,
              }}
            >
              Employee ID
            </div>

            <strong
              style={{
                display: "block",
                marginTop: "5px",
                fontSize: "15px",
              }}
            >
              {employeeCode}
            </strong>

          </div>


          <div>

            <div
              style={{
                fontSize: "11px",
                opacity: 0.7,
              }}
            >
              Department
            </div>

            <strong
              style={{
                display: "block",
                marginTop: "5px",
                fontSize: "15px",
              }}
            >
              {department}
            </strong>

          </div>


          <div>

            <div
              style={{
                fontSize: "11px",
                opacity: 0.7,
              }}
            >
              Year
            </div>

            <strong
              style={{
                display: "block",
                marginTop: "5px",
                fontSize: "15px",
              }}
            >
              {new Date().getFullYear()}
            </strong>

          </div>

        </div>

      </div>


      {/* =================================================
          ERROR
      ================================================= */}

      {error && (

        <div
          style={{
            background: "#fef2f2",
            border:
              "1px solid #fecaca",
            color: "#dc2626",
            padding:
              "13px 16px",
            borderRadius: "10px",
            marginBottom: "16px",
            fontSize: "14px",
          }}
        >
          {error}
        </div>

      )}


      {/* =================================================
          SUCCESS
      ================================================= */}

      {success && (

        <div
          style={{
            background: "#f0fdf4",
            border:
              "1px solid #bbf7d0",
            color: "#15803d",
            padding:
              "13px 16px",
            borderRadius: "10px",
            marginBottom: "16px",
            fontSize: "14px",
          }}
        >
          {success}
        </div>

      )}


      {/* =================================================
          STAT CARDS
      ================================================= */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(4, 1fr)",
          gap: "18px",
          marginBottom: "20px",
        }}
      >

        {/* PRESENT */}

        <StatCard
          icon={
            <CheckCircle2
              size={20}
            />
          }
          iconBackground="#ecfdf5"
          iconColor="#16a34a"
          title="Present"
          value={
            statistics.present
          }
          subtitle="Days present"
        />


        {/* ABSENT */}

        <StatCard
          icon={
            <XCircle size={20} />
          }
          iconBackground="#fef2f2"
          iconColor="#dc2626"
          title="Absent"
          value={
            statistics.absent
          }
          subtitle="Days absent"
        />


        {/* LEAVE */}

        <StatCard
          icon={
            <Umbrella size={20} />
          }
          iconBackground="#fff7ed"
          iconColor="#ea580c"
          title="Leave"
          value={
            statistics.leave
          }
          subtitle="Leave days"
        />


        {/* ATTENDANCE */}

        <StatCard
          icon={
            <TrendingUp size={20} />
          }
          iconBackground="#eff6ff"
          iconColor="#2563eb"
          title="Attendance"
          value={`${statistics.percentage}%`}
          subtitle="Overall attendance"
        />

      </div>


      {/* =================================================
          TODAY'S ATTENDANCE
      ================================================= */}

      <div
        style={{
          background: "#fff",
          border:
            "1px solid #dbe4ef",
          borderRadius: "14px",
          marginBottom: "20px",
          overflow: "hidden",
        }}
      >

        <div
          style={{
            padding:
              "18px 24px",
            borderBottom:
              "1px solid #e5eaf1",
          }}
        >

          <h2
            style={{
              margin: 0,
              fontSize: "18px",
              fontWeight: 700,
            }}
          >
            Today's Attendance
          </h2>

          <p
            style={{
              margin:
                "4px 0 0",
              color: "#64748b",
              fontSize: "13px",
            }}
          >
            {formatDate(new Date())}
          </p>

        </div>


        <div
          style={{
            padding:
              "22px 24px",
            display: "grid",
            gridTemplateColumns:
              "1fr 1fr 1fr",
            gap: "20px",
            alignItems: "center",
          }}
        >

          {/* CHECK IN */}

          <div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: "#64748b",
                fontSize: "13px",
                marginBottom: "7px",
              }}
            >
              <LogIn size={16} />
              Check In
            </div>

            <strong
              style={{
                fontSize: "18px",
              }}
            >
              {todayRecord?.checkIn
                ? formatTime(
                    todayRecord.checkIn
                  )
                : "--"}
            </strong>

          </div>


          {/* CHECK OUT */}

          <div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: "#64748b",
                fontSize: "13px",
                marginBottom: "7px",
              }}
            >
              <LogOut size={16} />
              Check Out
            </div>

            <strong
              style={{
                fontSize: "18px",
              }}
            >
              {todayRecord?.checkOut
                ? formatTime(
                    todayRecord.checkOut
                  )
                : "--"}
            </strong>

          </div>


          {/* STATUS */}

          <div>

            <div
              style={{
                color: "#64748b",
                fontSize: "13px",
                marginBottom: "7px",
              }}
            >
              Status
            </div>

            <span
              style={{
                display: "inline-block",
                padding:
                  "6px 12px",
                borderRadius:
                  "20px",
                fontSize: "12px",
                fontWeight: 650,
                ...getStatusStyle(
                  todayRecord?.status ||
                    "NOT MARKED"
                ),
              }}
            >
              {todayRecord?.status ||
                "NOT MARKED"}
            </span>

          </div>

        </div>


        {/* BUTTONS */}

        <div
          style={{
            padding:
              "0 24px 22px",
            display: "flex",
            gap: "12px",
          }}
        >

          {!todayRecord && (

            <button
              onClick={
                handleCheckIn
              }
              disabled={
                checkingIn
              }
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent:
                  "center",
                gap: "8px",
                padding:
                  "11px 20px",
                border: "none",
                borderRadius: "9px",
                background:
                  "#2563eb",
                color: "#fff",
                fontWeight: 650,
                cursor: checkingIn
                  ? "not-allowed"
                  : "pointer",
                opacity: checkingIn
                  ? 0.7
                  : 1,
              }}
            >

              <LogIn size={17} />

              {checkingIn
                ? "Checking In..."
                : "Check In"}

            </button>

          )}


          {todayRecord &&
            !todayRecord.checkOut && (

              <button
                onClick={
                  handleCheckOut
                }
                disabled={
                  checkingOut
                }
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent:
                    "center",
                  gap: "8px",
                  padding:
                    "11px 20px",
                  border: "none",
                  borderRadius: "9px",
                  background:
                    "#0f172a",
                  color: "#fff",
                  fontWeight: 650,
                  cursor:
                    checkingOut
                      ? "not-allowed"
                      : "pointer",
                  opacity:
                    checkingOut
                      ? 0.7
                      : 1,
                }}
              >

                <LogOut size={17} />

                {checkingOut
                  ? "Checking Out..."
                  : "Check Out"}

              </button>

            )}


          {todayRecord?.checkOut && (

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: "#15803d",
                background:
                  "#f0fdf4",
                border:
                  "1px solid #bbf7d0",
                borderRadius: "9px",
                padding:
                  "10px 16px",
                fontSize: "13px",
                fontWeight: 600,
              }}
            >

              <CheckCircle2
                size={17}
              />

              Today's attendance
              completed

            </div>

          )}

        </div>

      </div>


      {/* =================================================
          ATTENDANCE RECORDS
      ================================================= */}

      <div
        style={{
          background: "#fff",
          border:
            "1px solid #dbe4ef",
          borderRadius: "14px",
          overflow: "hidden",
        }}
      >

        {/* HEADER */}

        <div
          style={{
            display: "flex",
            justifyContent:
              "space-between",
            alignItems: "center",
            padding:
              "18px 24px",
            borderBottom:
              "1px solid #e5eaf1",
          }}
        >

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >

            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius:
                  "10px",
                background:
                  "#eff6ff",
                color: "#2563eb",
                display: "flex",
                alignItems:
                  "center",
                justifyContent:
                  "center",
              }}
            >
              <ClipboardList
                size={19}
              />
            </div>


            <div>

              <h2
                style={{
                  margin: 0,
                  fontSize: "17px",
                }}
              >
                Attendance Records
              </h2>

              <p
                style={{
                  margin:
                    "4px 0 0",
                  color: "#64748b",
                  fontSize: "12px",
                }}
              >
                Your recent attendance
                history
              </p>

            </div>

          </div>


          <span
            style={{
              background:
                "#eff6ff",
              color: "#2563eb",
              padding:
                "7px 12px",
              borderRadius:
                "20px",
              fontSize: "12px",
              fontWeight: 600,
            }}
          >
            {new Date().getFullYear()}
          </span>

        </div>


        {/* LOADING */}

        {loading ? (

          <div
            style={{
              padding: "70px 20px",
              textAlign: "center",
              color: "#64748b",
            }}
          >
            Loading attendance...
          </div>

        ) : attendance.length === 0 ? (

          /* EMPTY */

          <div
            style={{
              padding:
                "65px 20px",
              textAlign:
                "center",
            }}
          >

            <div
              style={{
                width: "70px",
                height: "70px",
                borderRadius:
                  "50%",
                background:
                  "#eff6ff",
                color: "#2563eb",
                display: "flex",
                alignItems:
                  "center",
                justifyContent:
                  "center",
                margin:
                  "0 auto 18px",
              }}
            >
              <CalendarDays
                size={30}
              />
            </div>

            <h3
              style={{
                margin: 0,
                fontSize: "17px",
              }}
            >
              No attendance records
              yet
            </h3>

            <p
              style={{
                margin:
                  "8px 0 0",
                color: "#64748b",
                fontSize: "13px",
              }}
            >
              Your attendance records
              will appear here once
              attendance is marked.
            </p>

          </div>

        ) : (

          /* TABLE */

          <div
            style={{
              overflowX:
                "auto",
            }}
          >

            <table
              style={{
                width: "100%",
                borderCollapse:
                  "collapse",
              }}
            >

              <thead>

                <tr
                  style={{
                    background:
                      "#f8fafc",
                  }}
                >

                  <th
                    style={thStyle}
                  >
                    Date
                  </th>

                  <th
                    style={thStyle}
                  >
                    Check In
                  </th>

                  <th
                    style={thStyle}
                  >
                    Check Out
                  </th>

                  <th
                    style={thStyle}
                  >
                    Status
                  </th>

                  <th
                    style={thStyle}
                  >
                    Remarks
                  </th>

                </tr>

              </thead>


              <tbody>

                {attendance.map(
                  (record) => (

                    <tr
                      key={
                        record._id
                      }
                      style={{
                        borderTop:
                          "1px solid #edf1f5",
                      }}
                    >

                      <td
                        style={tdStyle}
                      >
                        <div
                          style={{
                            display:
                              "flex",
                            alignItems:
                              "center",
                            gap: "8px",
                            fontWeight:
                              600,
                          }}
                        >
                          <CalendarDays
                            size={15}
                            color="#64748b"
                          />

                          {formatDate(
                            record.date
                          )}
                        </div>
                      </td>


                      <td
                        style={tdStyle}
                      >

                        <div
                          style={{
                            display:
                              "flex",
                            alignItems:
                              "center",
                            gap: "7px",
                            color:
                              "#475569",
                          }}
                        >
                          <LogIn
                            size={14}
                            color="#16a34a"
                          />

                          {formatTime(
                            record.checkIn
                          )}
                        </div>

                      </td>


                      <td
                        style={tdStyle}
                      >

                        <div
                          style={{
                            display:
                              "flex",
                            alignItems:
                              "center",
                            gap: "7px",
                            color:
                              "#475569",
                          }}
                        >
                          <LogOut
                            size={14}
                            color="#2563eb"
                          />

                          {formatTime(
                            record.checkOut
                          )}
                        </div>

                      </td>


                      <td
                        style={tdStyle}
                      >

                        <span
                          style={{
                            display:
                              "inline-block",
                            padding:
                              "6px 11px",
                            borderRadius:
                              "20px",
                            fontSize:
                              "11px",
                            fontWeight:
                              650,
                            ...getStatusStyle(
                              record.status
                            ),
                          }}
                        >
                          {record.status ||
                            "-"}
                        </span>

                      </td>


                      <td
                        style={{
                          ...tdStyle,
                          color:
                            "#64748b",
                        }}
                      >
                        {record.remarks ||
                          "-"}
                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* =================================================
          SMALL RESPONSIVE STYLE
      ================================================= */}

      <style>
        {`
          @keyframes spin {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }

          @media (max-width: 900px) {
            .attendance-stats {
              grid-template-columns: repeat(2, 1fr);
            }
          }
        `}
      </style>

    </div>

  );
}


// =====================================================
// STAT CARD
// =====================================================

function StatCard({
  icon,
  iconBackground,
  iconColor,
  title,
  value,
  subtitle,
}) {

  return (

    <div
      style={{
        background: "#fff",
        border:
          "1px solid #dbe4ef",
        borderRadius: "14px",
        padding:
          "20px",
        minHeight:
          "125px",
        boxSizing:
          "border-box",
      }}
    >

      <div
        style={{
          width: "42px",
          height: "42px",
          borderRadius: "10px",
          background:
            iconBackground,
          color: iconColor,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "14px",
        }}
      >
        {icon}
      </div>


      <div
        style={{
          fontSize: "12px",
          color: "#64748b",
          marginBottom: "5px",
        }}
      >
        {title}
      </div>


      <div
        style={{
          fontSize: "25px",
          fontWeight: 750,
          color: "#0f172a",
        }}
      >
        {value}
      </div>


      <div
        style={{
          marginTop: "4px",
          fontSize: "11px",
          color: "#94a3b8",
        }}
      >
        {subtitle}
      </div>

    </div>

  );
}


// =====================================================
// TABLE STYLES
// =====================================================

const thStyle = {
  textAlign: "left",
  padding: "13px 18px",
  fontSize: "11px",
  fontWeight: 650,
  color: "#64748b",
  textTransform: "uppercase",
  letterSpacing: "0.3px",
};

const tdStyle = {
  padding: "15px 18px",
  fontSize: "13px",
  color: "#0f172a",
};


export default Attendance;