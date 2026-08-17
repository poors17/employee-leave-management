import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  RefreshCw,
  CalendarDays,
  Clock3,
  CheckCircle2,
  XCircle,
  Umbrella,
  ClipboardList,
  Plus,
  Hourglass
} from "lucide-react";

import API from "../services/api";

function LeaveRequests() {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [employee, setEmployee] = useState(null);

  // =====================================================
  // LOAD LEAVE REQUESTS
  // =====================================================

  const loadRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        navigate("/");
        return;
      }

      const user = JSON.parse(storedUser);

      /*
       * Your login/user object may contain employeeId.
       */

      const employeeId = user.employeeId;

      if (!employeeId) {
        setError("Employee information not found.");
        setLoading(false);
        return;
      }

      // -------------------------------------------------
      // GET EMPLOYEE DETAILS
      // -------------------------------------------------

      try {
        const employeeResponse =
          await API.get(`/employees/${employeeId}`);

        setEmployee(employeeResponse.data);
      } catch (employeeError) {
        console.log(
          "Employee details could not be loaded:",
          employeeError
        );
      }

      // -------------------------------------------------
      // GET MY LEAVE REQUESTS
      // -------------------------------------------------

      const response = await API.get(
        `/leave-requests/my/${employeeId}`
      );

      const result = response.data;

      if (Array.isArray(result)) {
        setRequests(result);
      } else if (Array.isArray(result.leaveRequests)) {
        setRequests(result.leaveRequests);
      } else if (Array.isArray(result.requests)) {
        setRequests(result.requests);
      } else {
        setRequests([]);
      }

    } catch (err) {
      console.error(
        "Leave requests loading error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Failed to load leave requests"
      );

      setRequests([]);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  // =====================================================
  // DATE FORMAT
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }
    );
  };

  // =====================================================
  // STATUS STYLE
  // =====================================================

  const getStatusStyle = (status) => {
    switch (status) {
      case "APPROVED":
        return {
          background: "#ecfdf5",
          color: "#16a34a",
          border: "1px solid #bbf7d0"
        };

      case "REJECTED":
        return {
          background: "#fef2f2",
          color: "#dc2626",
          border: "1px solid #fecaca"
        };

      case "CANCELLED":
        return {
          background: "#f1f5f9",
          color: "#64748b",
          border: "1px solid #e2e8f0"
        };

      default:
        return {
          background: "#fff7ed",
          color: "#ea580c",
          border: "1px solid #fed7aa"
        };
    }
  };

  // =====================================================
  // COUNTS
  // =====================================================

  const pendingCount = requests.filter(
    (item) => item.status === "PENDING"
  ).length;

  const approvedCount = requests.filter(
    (item) => item.status === "APPROVED"
  ).length;

  const rejectedCount = requests.filter(
    (item) => item.status === "REJECTED"
  ).length;

  const totalDays = requests
    .filter(
      (item) => item.status === "APPROVED"
    )
    .reduce(
      (total, item) =>
        total + Number(item.numberOfDays || 0),
      0
    );

  // =====================================================
  // EMPLOYEE DISPLAY
  // =====================================================

  const employeeName = employee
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

  const currentYear =
    new Date().getFullYear();

  // =====================================================
  // UI
  // =====================================================

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f5f8fc",
        padding: "36px",
        boxSizing: "border-box"
      }}
    >

      {/* =================================================
          TOP HEADER
      ================================================= */}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "28px"
        }}
      >

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "15px"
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
                "1px solid #dbe3ef",
              background: "white",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer"
            }}
          >
            <ArrowLeft
              size={21}
              color="#0f172a"
            />
          </button>

          <div>

            <h1
              style={{
                margin: 0,
                color: "#0f172a",
                fontSize: "30px",
                fontWeight: "700"
              }}
            >
              Leave Requests
            </h1>

            <p
              style={{
                margin: "6px 0 0",
                color: "#64748b",
                fontSize: "14px"
              }}
            >
              Track and manage your leave requests.
            </p>

          </div>

        </div>


        {/* TOP BUTTONS */}

        <div
          style={{
            display: "flex",
            gap: "10px"
          }}
        >

          <button
            onClick={loadRequests}
            style={{
              height: "40px",
              padding: "0 16px",
              background: "white",
              border:
                "1px solid #dbe3ef",
              borderRadius: "9px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "#2563eb",
              fontWeight: "600",
              cursor: "pointer"
            }}
          >
            <RefreshCw size={16} />
            Refresh
          </button>


          <button
            onClick={() =>
              navigate("/apply-leave")
            }
            style={{
              height: "40px",
              padding: "0 17px",
              background: "#2563eb",
              border: "none",
              borderRadius: "9px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "white",
              fontWeight: "600",
              cursor: "pointer",
              boxShadow:
                "0 4px 10px rgba(37,99,235,0.18)"
            }}
          >
            <Plus size={17} />
            Apply for Leave
          </button>

        </div>

      </div>


      {/* =================================================
          EMPLOYEE BLUE HEADER
      ================================================= */}

      <div
        style={{
          background:
            "linear-gradient(135deg, #1e2f70 0%, #2563eb 100%)",
          borderRadius: "15px",
          padding: "28px",
          color: "white",
          marginBottom: "20px",
          boxShadow:
            "0 8px 24px rgba(37,99,235,0.16)"
        }}
      >

        {/* TOP */}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >

          <div>

            <div
              style={{
                fontSize: "12px",
                opacity: 0.72,
                letterSpacing: "0.5px",
                marginBottom: "7px"
              }}
            >
              EMPLOYEE LEAVE MANAGEMENT
            </div>

            <h2
              style={{
                margin: 0,
                fontSize: "22px",
                fontWeight: "700"
              }}
            >
              {employeeName.toUpperCase()}
            </h2>

            <div
              style={{
                marginTop: "7px",
                fontSize: "13px",
                opacity: 0.85
              }}
            >
              {department} • {designation}
            </div>

          </div>


          {/* PROFILE CIRCLE */}

          <div
            style={{
              width: "58px",
              height: "58px",
              borderRadius: "50%",
              background:
                "rgba(255,255,255,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "22px",
              fontWeight: "700"
            }}
          >
            {employeeName
              ? employeeName.charAt(0).toUpperCase()
              : "P"}
          </div>

        </div>


        {/* DIVIDER */}

        <div
          style={{
            height: "1px",
            background:
              "rgba(255,255,255,0.18)",
            margin:
              "22px 0 19px"
          }}
        />


        {/* EMPLOYEE DETAILS */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(3, 1fr)",
            gap: "30px"
          }}
        >

          <div>

            <div
              style={{
                fontSize: "11px",
                opacity: 0.7,
                marginBottom: "5px"
              }}
            >
              Employee ID
            </div>

            <strong>
              {employeeCode}
            </strong>

          </div>


          <div>

            <div
              style={{
                fontSize: "11px",
                opacity: 0.7,
                marginBottom: "5px"
              }}
            >
              Department
            </div>

            <strong>
              {department}
            </strong>

          </div>


          <div>

            <div
              style={{
                fontSize: "11px",
                opacity: 0.7,
                marginBottom: "5px"
              }}
            >
              Year
            </div>

            <strong>
              {currentYear}
            </strong>

          </div>

        </div>

      </div>


      {/* =================================================
          STAT CARDS
      ================================================= */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(4, 1fr)",
          gap: "18px",
          marginBottom: "22px"
        }}
      >

        {/* TOTAL */}

        <StatCard
          icon={
            <ClipboardList
              size={20}
              color="#2563eb"
            />
          }
          iconBg="#eff6ff"
          title="Total Requests"
          value={requests.length}
          subtitle="Requests submitted"
        />


        {/* PENDING */}

        <StatCard
          icon={
            <Hourglass
              size={20}
              color="#ea580c"
            />
          }
          iconBg="#fff7ed"
          title="Pending"
          value={pendingCount}
          subtitle="Awaiting approval"
        />


        {/* APPROVED */}

        <StatCard
          icon={
            <CheckCircle2
              size={20}
              color="#16a34a"
            />
          }
          iconBg="#ecfdf5"
          title="Approved"
          value={approvedCount}
          subtitle={`${totalDays} approved day(s)`}
        />


        {/* REJECTED */}

        <StatCard
          icon={
            <XCircle
              size={20}
              color="#dc2626"
            />
          }
          iconBg="#fef2f2"
          title="Rejected"
          value={rejectedCount}
          subtitle="Requests rejected"
        />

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
            padding: "14px 17px",
            borderRadius: "10px",
            marginBottom: "20px"
          }}
        >
          {error}
        </div>
      )}


      {/* =================================================
          REQUESTS CARD
      ================================================= */}

      <div
        style={{
          background: "white",
          border:
            "1px solid #dbe3ef",
          borderRadius: "15px",
          overflow: "hidden",
          boxShadow:
            "0 2px 8px rgba(15,23,42,0.02)"
        }}
      >

        {/* CARD HEADER */}

        <div
          style={{
            padding: "20px 25px",
            borderBottom:
              "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between"
          }}
        >

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px"
            }}
          >

            <div
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "10px",
                background: "#eff6ff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >

              <CalendarDays
                size={21}
                color="#2563eb"
              />

            </div>

            <div>

              <h2
                style={{
                  margin: 0,
                  color: "#0f172a",
                  fontSize: "18px"
                }}
              >
                Leave Requests
              </h2>

              <p
                style={{
                  margin:
                    "4px 0 0",
                  color: "#64748b",
                  fontSize: "13px"
                }}
              >
                Your recent leave history
              </p>

            </div>

          </div>


          <div
            style={{
              background: "#eff6ff",
              color: "#2563eb",
              padding: "7px 13px",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: "600"
            }}
          >
            {currentYear}
          </div>

        </div>


        {/* =================================================
            LOADING
        ================================================= */}

        {loading ? (

          <div
            style={{
              minHeight: "300px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: "#64748b"
            }}
          >

            <RefreshCw
              size={32}
              color="#2563eb"
              style={{
                marginBottom: "12px"
              }}
            />

            <p>
              Loading leave requests...
            </p>

          </div>

        ) : requests.length === 0 ? (

          /* =================================================
             EMPTY STATE
          ================================================= */

          <div
            style={{
              minHeight: "330px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center"
            }}
          >

            <div
              style={{
                width: "70px",
                height: "70px",
                borderRadius: "50%",
                background: "#eff6ff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "18px"
              }}
            >

              <ClipboardList
                size={34}
                color="#2563eb"
              />

            </div>


            <h3
              style={{
                margin: 0,
                color: "#0f172a",
                fontSize: "18px"
              }}
            >
              No leave requests yet
            </h3>


            <p
              style={{
                color: "#64748b",
                fontSize: "13px",
                margin:
                  "8px 0 18px"
              }}
            >
              Your leave requests will
              appear here once you apply.
            </p>


            <button
              onClick={() =>
                navigate("/apply-leave")
              }
              style={{
                background: "#2563eb",
                border: "none",
                color: "white",
                borderRadius: "8px",
                padding:
                  "10px 18px",
                cursor: "pointer",
                fontWeight: "600",
                display: "flex",
                alignItems: "center",
                gap: "7px"
              }}
            >

              <Plus size={16} />

              Apply for Leave

            </button>

          </div>

        ) : (

          /* =================================================
             REQUEST LIST
          ================================================= */

          <div>

            {requests.map(
              (request, index) => {

                const status =
                  request.status ||
                  "PENDING";

                return (

                  <div
                    key={
                      request._id ||
                      index
                    }
                    style={{
                      padding:
                        "22px 25px",
                      borderBottom:
                        "1px solid #eef2f7"
                    }}
                  >

                    {/* TOP */}

                    <div
                      style={{
                        display: "flex",
                        justifyContent:
                          "space-between",
                        alignItems:
                          "flex-start"
                      }}
                    >

                      <div>

                        <h3
                          style={{
                            margin: 0,
                            color:
                              "#0f172a",
                            fontSize:
                              "16px"
                          }}
                        >
                          {request
                            .leaveType
                            ?.name ||
                            "Leave"}
                        </h3>

                        <p
                          style={{
                            margin:
                              "6px 0 0",
                            color:
                              "#64748b",
                            fontSize:
                              "13px"
                          }}
                        >
                          {request.reason ||
                            "No reason provided"}
                        </p>

                      </div>


                      <span
                        style={{
                          ...getStatusStyle(
                            status
                          ),
                          padding:
                            "6px 13px",
                          borderRadius:
                            "20px",
                          fontSize:
                            "12px",
                          fontWeight:
                            "600"
                        }}
                      >
                        {status}
                      </span>

                    </div>


                    {/* DETAILS */}

                    <div
                      style={{
                        display:
                          "flex",
                        gap: "30px",
                        marginTop:
                          "16px",
                        color:
                          "#64748b",
                        fontSize:
                          "13px"
                      }}
                    >

                      <span
                        style={{
                          display:
                            "flex",
                          alignItems:
                            "center",
                          gap: "6px"
                        }}
                      >

                        <CalendarDays
                          size={15}
                        />

                        {formatDate(
                          request.startDate
                        )}

                        <span>
                          →
                        </span>

                        {formatDate(
                          request.endDate
                        )}

                      </span>


                      <span
                        style={{
                          display:
                            "flex",
                          alignItems:
                            "center",
                          gap: "6px"
                        }}
                      >

                        <Clock3
                          size={15}
                        />

                        {request.numberOfDays ||
                          0}{" "}
                        day(s)

                      </span>

                    </div>

                  </div>

                );
              }
            )}

          </div>

        )}

      </div>

    </div>
  );
}


// =====================================================
// STAT CARD COMPONENT
// =====================================================

function StatCard({
  icon,
  iconBg,
  title,
  value,
  subtitle
}) {
  return (
    <div
      style={{
        background: "white",
        border:
          "1px solid #dbe3ef",
        borderRadius: "14px",
        padding: "20px",
        minHeight: "125px",
        boxSizing: "border-box"
      }}
    >

      <div
        style={{
          width: "42px",
          height: "42px",
          borderRadius: "10px",
          background: iconBg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "13px"
        }}
      >
        {icon}
      </div>


      <div
        style={{
          color: "#64748b",
          fontSize: "13px",
          marginBottom: "6px"
        }}
      >
        {title}
      </div>


      <div
        style={{
          color: "#0f172a",
          fontSize: "25px",
          fontWeight: "700",
          lineHeight: "1"
        }}
      >
        {value}
      </div>


      <div
        style={{
          color: "#94a3b8",
          fontSize: "11px",
          marginTop: "7px"
        }}
      >
        {subtitle}
      </div>

    </div>
  );
}

export default LeaveRequests;