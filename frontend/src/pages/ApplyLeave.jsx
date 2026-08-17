import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  FileText,
  Send,
  X,
  CheckCircle2
} from "lucide-react";

import API from "../services/api";

function ApplyLeave() {
  const navigate = useNavigate();

  const [leaveType, setLeaveType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");

  const [employeeId, setEmployeeId] = useState("");
  const [employee, setEmployee] = useState(null);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // =====================================================
  // LEAVE TYPES
  // =====================================================

  const leaveTypes = [
    {
      value: "CASUAL",
      label: "Casual Leave",
      description: "For personal or short-term needs"
    },
    {
      value: "SICK",
      label: "Sick Leave",
      description: "For illness or medical reasons"
    },
    {
      value: "EARNED",
      label: "Earned Leave",
      description: "Planned leave from available balance"
    },
    {
      value: "EMERGENCY",
      label: "Emergency Leave",
      description: "For unexpected emergencies"
    },
    {
      value: "MATERNITY",
      label: "Maternity Leave",
      description: "Leave for maternity purposes"
    },
    {
      value: "PATERNITY",
      label: "Paternity Leave",
      description: "Leave for paternity purposes"
    },
    {
      value: "LOP",
      label: "Loss of Pay",
      description: "Leave without pay"
    }
  ];

  // =====================================================
  // GET LOGGED-IN EMPLOYEE
  // =====================================================

  useEffect(() => {
    const storedUser =
      localStorage.getItem("user");

    if (!storedUser) {
      navigate("/");
      return;
    }

    try {
      const user = JSON.parse(storedUser);

      const id =
        user.employeeId ||
        user.employee?._id ||
        user.employee?._id;

      if (id) {
        setEmployeeId(id);

        loadEmployee(id);
      }
    } catch (err) {
      console.error(
        "User data error:",
        err
      );
    }
  }, []);

  // =====================================================
  // LOAD EMPLOYEE
  // =====================================================

  const loadEmployee = async (id) => {
    try {
      const response =
        await API.get(`/employees/${id}`);

      setEmployee(response.data);

    } catch (err) {
      console.log(
        "Employee details unavailable"
      );
    }
  };

  // =====================================================
  // NUMBER OF DAYS
  // =====================================================

  const calculateDays = () => {
    if (!startDate || !endDate) {
      return 0;
    }

    const start =
      new Date(startDate);

    const end =
      new Date(endDate);

    if (end < start) {
      return 0;
    }

    const difference =
      end.getTime() -
      start.getTime();

    return (
      Math.floor(
        difference /
          (1000 * 60 * 60 * 24)
      ) + 1
    );
  };

  const numberOfDays =
    calculateDays();

  // =====================================================
  // SUBMIT
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!leaveType) {
      setError(
        "Please select a leave type."
      );
      return;
    }

    if (!startDate || !endDate) {
      setError(
        "Please select start and end dates."
      );
      return;
    }

    if (numberOfDays <= 0) {
      setError(
        "End date must be after or equal to start date."
      );
      return;
    }

    if (!reason.trim()) {
      setError(
        "Please enter the reason for leave."
      );
      return;
    }

    if (!employeeId) {
      setError(
        "Employee information not found."
      );
      return;
    }

    try {
      setLoading(true);

      await API.post(
        "/leave-requests",
        {
          employee: employeeId,
          leaveType: leaveType,
          startDate,
          endDate,
          numberOfDays,
          reason: reason.trim()
        }
      );

      setSuccess(
        "Leave request submitted successfully!"
      );

      setLeaveType("");
      setStartDate("");
      setEndDate("");
      setReason("");

      setTimeout(() => {
        navigate("/leave-requests");
      }, 1200);

    } catch (err) {
      console.error(
        "Apply leave error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Failed to submit leave request."
      );

    } finally {
      setLoading(false);
    }
  };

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
          HEADER
      ================================================= */}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "15px",
          marginBottom: "25px"
        }}
      >

        <button
          onClick={() =>
            navigate("/leave-requests")
          }
          style={{
            width: "44px",
            height: "44px",
            background: "white",
            border:
              "1px solid #dbe3ef",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer"
          }}
        >
          <ArrowLeft size={21} />
        </button>

        <div>

          <h1
            style={{
              margin: 0,
              fontSize: "30px",
              color: "#0f172a"
            }}
          >
            Apply for Leave
          </h1>

          <p
            style={{
              margin:
                "6px 0 0",
              color: "#64748b",
              fontSize: "14px"
            }}
          >
            Submit a new leave request for approval.
          </p>

        </div>

      </div>


      {/* =================================================
          EMPLOYEE INFO
      ================================================= */}

      <div
        style={{
          background:
            "linear-gradient(135deg, #1e2f70, #2563eb)",
          borderRadius: "15px",
          padding: "23px 28px",
          color: "white",
          marginBottom: "20px",
          display: "grid",
          gridTemplateColumns:
            "repeat(3, 1fr)",
          gap: "20px",
          boxShadow:
            "0 7px 20px rgba(37,99,235,0.15)"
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
            {employee?.employeeCode ||
              "EMP002"}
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
            Employee Name
          </div>

          <strong>
            {employee
              ? `${employee.firstName || ""} ${
                  employee.lastName || ""
                }`
              : "POORVAJA S"}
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
            {employee?.department || "IT"}
          </strong>
        </div>

      </div>


      {/* =================================================
          MAIN FORM
      ================================================= */}

      <form
        onSubmit={handleSubmit}
        style={{
          background: "white",
          border:
            "1px solid #dbe3ef",
          borderRadius: "15px",
          padding: "28px",
          boxShadow:
            "0 3px 12px rgba(15,23,42,0.03)"
        }}
      >

        {/* =================================================
            LEAVE TYPE
        ================================================= */}

        <div
          style={{
            marginBottom: "25px"
          }}
        >

          <label
            style={{
              display: "block",
              fontSize: "14px",
              fontWeight: "600",
              color: "#0f172a",
              marginBottom: "9px"
            }}
          >
            Leave Type *
          </label>


          <div
            style={{
              position: "relative"
            }}
          >

            <FileText
              size={18}
              color="#64748b"
              style={{
                position: "absolute",
                left: "15px",
                top: "50%",
                transform:
                  "translateY(-50%)",
                pointerEvents: "none"
              }}
            />

            <select
              value={leaveType}
              onChange={(e) =>
                setLeaveType(
                  e.target.value
                )
              }
              style={{
                width: "100%",
                height: "50px",
                padding:
                  "0 45px",
                border:
                  "1px solid #cbd5e1",
                borderRadius: "10px",
                background: "#fff",
                color: leaveType
                  ? "#0f172a"
                  : "#64748b",
                fontSize: "14px",
                outline: "none",
                cursor: "pointer",
                boxSizing:
                  "border-box"
              }}
            >

              <option value="">
                Select leave type
              </option>

              {leaveTypes.map(
                (type) => (
                  <option
                    key={type.value}
                    value={type.value}
                  >
                    {type.label}
                  </option>
                )
              )}

            </select>

          </div>


          {/* SELECTED TYPE DESCRIPTION */}

          {leaveType && (
            <div
              style={{
                marginTop: "9px",
                padding:
                  "10px 13px",
                background: "#eff6ff",
                borderRadius: "8px",
                color: "#2563eb",
                fontSize: "12px"
              }}
            >
              {
                leaveTypes.find(
                  (item) =>
                    item.value ===
                    leaveType
                )?.description
              }
            </div>
          )}

        </div>


        {/* =================================================
            DATES
        ================================================= */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "1fr 1fr",
            gap: "20px",
            marginBottom: "20px"
          }}
        >

          {/* START */}

          <div>

            <label
              style={{
                display: "block",
                fontSize: "14px",
                fontWeight: "600",
                color: "#0f172a",
                marginBottom: "9px"
              }}
            >
              Start Date *
            </label>

            <div
              style={{
                position: "relative"
              }}
            >

              <CalendarDays
                size={18}
                color="#64748b"
                style={{
                  position:
                    "absolute",
                  left: "15px",
                  top: "50%",
                  transform:
                    "translateY(-50%)",
                  pointerEvents:
                    "none"
                }}
              />

              <input
                type="date"
                value={startDate}
                onChange={(e) =>
                  setStartDate(
                    e.target.value
                  )
                }
                style={{
                  width: "100%",
                  height: "50px",
                  padding:
                    "0 15px 0 45px",
                  border:
                    "1px solid #cbd5e1",
                  borderRadius: "10px",
                  fontSize: "14px",
                  boxSizing:
                    "border-box",
                  outline: "none"
                }}
              />

            </div>

          </div>


          {/* END */}

          <div>

            <label
              style={{
                display: "block",
                fontSize: "14px",
                fontWeight: "600",
                color: "#0f172a",
                marginBottom: "9px"
              }}
            >
              End Date *
            </label>

            <div
              style={{
                position: "relative"
              }}
            >

              <CalendarDays
                size={18}
                color="#64748b"
                style={{
                  position:
                    "absolute",
                  left: "15px",
                  top: "50%",
                  transform:
                    "translateY(-50%)",
                  pointerEvents:
                    "none"
                }}
              />

              <input
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) =>
                  setEndDate(
                    e.target.value
                  )
                }
                style={{
                  width: "100%",
                  height: "50px",
                  padding:
                    "0 15px 0 45px",
                  border:
                    "1px solid #cbd5e1",
                  borderRadius: "10px",
                  fontSize: "14px",
                  boxSizing:
                    "border-box",
                  outline: "none"
                }}
              />

            </div>

          </div>

        </div>


        {/* =================================================
            DAYS
        ================================================= */}

        <div
          style={{
            background:
              "linear-gradient(135deg, #eff6ff, #eef4ff)",
            border:
              "1px solid #dbeafe",
            borderRadius: "12px",
            padding: "18px",
            display: "flex",
            alignItems: "center",
            gap: "15px",
            marginBottom: "24px"
          }}
        >

          <div
            style={{
              width: "46px",
              height: "46px",
              background: "#dbeafe",
              borderRadius: "11px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >

            <Clock3
              size={22}
              color="#2563eb"
            />

          </div>


          <div>

            <div
              style={{
                fontSize: "12px",
                color: "#64748b"
              }}
            >
              Number of Days
            </div>

            <div
              style={{
                fontSize: "20px",
                fontWeight: "700",
                color: "#2563eb",
                marginTop: "2px"
              }}
            >
              {numberOfDays} day(s)
            </div>

          </div>

        </div>


        {/* =================================================
            REASON
        ================================================= */}

        <div
          style={{
            marginBottom: "25px"
          }}
        >

          <label
            style={{
              display: "block",
              fontSize: "14px",
              fontWeight: "600",
              color: "#0f172a",
              marginBottom: "9px"
            }}
          >
            Reason *
          </label>

          <textarea
            value={reason}
            onChange={(e) =>
              setReason(
                e.target.value
              )
            }
            placeholder="Enter the reason for your leave..."
            rows={5}
            style={{
              width: "100%",
              padding: "15px",
              border:
                "1px solid #cbd5e1",
              borderRadius: "10px",
              fontSize: "14px",
              resize: "vertical",
              outline: "none",
              boxSizing:
                "border-box",
              fontFamily:
                "inherit"
            }}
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
              padding: "13px 15px",
              borderRadius: "9px",
              marginBottom: "18px",
              fontSize: "13px"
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
              background: "#ecfdf5",
              border:
                "1px solid #bbf7d0",
              color: "#16a34a",
              padding: "13px 15px",
              borderRadius: "9px",
              marginBottom: "18px",
              fontSize: "13px",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >

            <CheckCircle2 size={17} />

            {success}

          </div>
        )}


        {/* =================================================
            BUTTONS
        ================================================= */}

        <div
          style={{
            display: "flex",
            justifyContent:
              "flex-end",
            gap: "12px"
          }}
        >

          <button
            type="button"
            onClick={() =>
              navigate("/leave-requests")
            }
            style={{
              height: "44px",
              padding:
                "0 20px",
              background: "white",
              border:
                "1px solid #cbd5e1",
              borderRadius: "9px",
              color: "#334155",
              fontWeight: "600",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "7px"
            }}
          >

            <X size={17} />

            Cancel

          </button>


          <button
            type="submit"
            disabled={loading}
            style={{
              height: "44px",
              padding:
                "0 22px",
              background:
                loading
                  ? "#93c5fd"
                  : "#2563eb",
              border: "none",
              borderRadius: "9px",
              color: "white",
              fontWeight: "600",
              cursor:
                loading
                  ? "not-allowed"
                  : "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >

            <Send size={17} />

            {loading
              ? "Submitting..."
              : "Submit Leave Request"}

          </button>

        </div>

      </form>

    </div>
  );
}

export default ApplyLeave;