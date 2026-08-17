
import { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import API from "../services/api";
import "./LeaveBalance.css";

function LeaveBalance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(
    localStorage.getItem("user")
  );

  const employeeId = user?.employeeId;

  // =====================================================
  // LOAD LEAVE BALANCE
  // =====================================================
  const loadBalances = async () => {
    try {
      setLoading(true);
      setError("");

      if (!employeeId) {
        setError(
          "No employee is linked to this account."
        );
        return;
      }

      const response = await API.get(
        `/leave-balances/employee/${employeeId}`
      );

      setData(response.data);

    } catch (err) {
      console.error(
        "Leave balance loading error:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Failed to load leave balance."
      );

    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOAD ON PAGE OPEN
  // =====================================================
  useEffect(() => {
    loadBalances();
  }, []);

  // =====================================================
  // LOADING
  // =====================================================
  if (loading) {
    return (
      <div className="page-loading">
        <RefreshCw
          size={22}
          className="spin"
        />
        <span>
          Loading leave balance...
        </span>
      </div>
    );
  }

  // =====================================================
  // ERROR
  // =====================================================
  if (error) {
    return (
      <div className="page-error">

        <AlertCircle size={30} />

        <h2>
          Unable to load leave balance
        </h2>

        <p>{error}</p>

        <button
          onClick={loadBalances}
          className="retry-button"
        >
          <RefreshCw size={16} />
          Try Again
        </button>

      </div>
    );
  }

  const balances = data?.balances || [];

  // =====================================================
  // TOTALS
  // =====================================================
  const totalAllocated = balances.reduce(
    (sum, item) =>
      sum + Number(item.allocated || 0),
    0
  );

  const totalUsed = balances.reduce(
    (sum, item) =>
      sum + Number(item.used || 0),
    0
  );

  const totalRemaining = balances.reduce(
    (sum, item) =>
      sum + Number(item.remaining || 0),
    0
  );

  const usedPercentage =
    totalAllocated > 0
      ? Math.round(
          (totalUsed / totalAllocated) * 100
        )
      : 0;

  // =====================================================
  // UI
  // =====================================================
  return (
    <div className="leave-balance-page">

      {/* =================================================
          HEADER
      ================================================= */}
      <div className="page-header">

        <div>
          <h1>
            Leave Balance
          </h1>

          <p>
            View your available and used leave
            for {data?.year}.
          </p>
        </div>

        <button
          className="refresh-button"
          onClick={loadBalances}
        >
          <RefreshCw size={16} />
          Refresh
        </button>

      </div>


      {/* =================================================
          EMPLOYEE INFO
      ================================================= */}
      {data?.employee && (
        <div className="employee-info-card">

          <div className="employee-avatar">
            {data.employee.name
              ?.charAt(0)
              ?.toUpperCase()}
          </div>

          <div>

            <h3>
              {data.employee.name}
            </h3>

            <p>
              {data.employee.employeeCode}
              {" • "}
              {data.employee.department}
            </p>

          </div>

        </div>
      )}


      {/* =================================================
          SUMMARY CARDS
      ================================================= */}
      <div className="balance-summary">

        {/* ALLOCATED */}
        <div className="balance-summary-card">

          <div className="summary-icon blue">
            <CalendarDays size={21} />
          </div>

          <div>
            <span>
              Total Allocated
            </span>

            <strong>
              {totalAllocated}
            </strong>

            <small>
              days this year
            </small>
          </div>

        </div>


        {/* USED */}
        <div className="balance-summary-card">

          <div className="summary-icon purple">
            <Clock3 size={21} />
          </div>

          <div>
            <span>
              Leave Used
            </span>

            <strong>
              {totalUsed}
            </strong>

            <small>
              days taken
            </small>
          </div>

        </div>


        {/* REMAINING */}
        <div className="balance-summary-card">

          <div className="summary-icon green">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>
              Available
            </span>

            <strong>
              {totalRemaining}
            </strong>

            <small>
              days remaining
            </small>
          </div>

        </div>


        {/* UTILIZATION */}
        <div className="balance-summary-card">

          <div className="summary-icon orange">
            <AlertCircle size={21} />
          </div>

          <div>
            <span>
              Used
            </span>

            <strong>
              {usedPercentage}%
            </strong>

            <small>
              of allocated leave
            </small>
          </div>

        </div>

      </div>


      {/* =================================================
          PROGRESS
      ================================================= */}
      <div className="balance-progress-card">

        <div className="section-title">

          <div>
            <h2>
              Overall Leave Usage
            </h2>

            <p>
              Your leave utilization for {data?.year}
            </p>
          </div>

          <strong>
            {usedPercentage}%
          </strong>

        </div>

        <div className="progress-track">

          <div
            className="progress-fill"
            style={{
              width: `${Math.min(
                usedPercentage,
                100
              )}%`,
            }}
          />

        </div>

        <div className="progress-labels">

          <span>
            {totalUsed} days used
          </span>

          <span>
            {totalRemaining} days remaining
          </span>

        </div>

      </div>


      {/* =================================================
          LEAVE TYPE TABLE
      ================================================= */}
      <div className="leave-table-card">

        <div className="section-title">

          <div>
            <h2>
              Leave Types
            </h2>

            <p>
              Detailed leave balance by type
            </p>
          </div>

        </div>


        {balances.length === 0 ? (

          <div className="empty-state">

            <CalendarDays size={42} />

            <h3>
              No leave balance configured
            </h3>

            <p>
              Your leave balance has not been
              configured yet. Please contact HR.
            </p>

          </div>

        ) : (

          <div className="leave-table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>
                    Leave Type
                  </th>

                  <th>
                    Allocated
                  </th>

                  <th>
                    Used
                  </th>

                  <th>
                    Remaining
                  </th>

                  <th>
                    Usage
                  </th>
                </tr>
              </thead>

              <tbody>

                {balances.map((balance) => {

                  const allocated =
                    Number(
                      balance.allocated || 0
                    );

                  const used =
                    Number(
                      balance.used || 0
                    );

                  const remaining =
                    Number(
                      balance.remaining || 0
                    );

                  const percentage =
                    allocated > 0
                      ? Math.round(
                          (used /
                            allocated) *
                            100
                        )
                      : 0;

                  return (
                    <tr
                      key={balance._id}
                    >

                      <td>

                        <div className="leave-name">

                          <div className="leave-type-icon">
                            <CalendarDays
                              size={17}
                            />
                          </div>

                          <div>

                            <strong>
                              {balance.leaveType
                                ?.name ||
                                "Leave"}
                            </strong>

                            <small>
                              {balance.leaveType
                                ?.defaultDays
                                ? `${balance.leaveType.defaultDays} default days`
                                : ""}
                            </small>

                          </div>

                        </div>

                      </td>


                      <td>
                        <strong>
                          {allocated}
                        </strong>
                        <span>
                          days
                        </span>
                      </td>


                      <td>
                        <strong>
                          {used}
                        </strong>
                        <span>
                          days
                        </span>
                      </td>


                      <td>

                        <span
                          className={
                            remaining > 0
                              ? "remaining-badge"
                              : "zero-badge"
                          }
                        >
                          {remaining} days
                        </span>

                      </td>


                      <td>

                        <div className="table-progress">

                          <div className="table-progress-track">

                            <div
                              className="table-progress-fill"
                              style={{
                                width: `${Math.min(
                                  percentage,
                                  100
                                )}%`,
                              }}
                            />

                          </div>

                          <span>
                            {percentage}%
                          </span>

                        </div>

                      </td>

                    </tr>
                  );

                })}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}

export default LeaveBalance;