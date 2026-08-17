import { useEffect, useState } from "react";

import {
  Users,
  UserCheck,
  RefreshCw,
  UserRound
} from "lucide-react";

import API from "../services/api";

import "./ManagerAssignment.css";


function ManagerAssignment() {

  const [employees, setEmployees] =
    useState([]);

  const [managers, setManagers] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");


  // =====================================================
  // LOAD DATA
  // =====================================================

  const loadData = async () => {

    try {

      setLoading(true);

      setError("");

      const [
        employeesResponse,
        managersResponse
      ] = await Promise.all([

        API.get(
          "/manager-assignment/employees"
        ),

        API.get(
          "/manager-assignment/managers"
        )

      ]);


      setEmployees(
        employeesResponse.data
      );

      setManagers(
        managersResponse.data
      );


    } catch (err) {

      console.error(
        "Load assignment data error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Failed to load employee data"
      );

    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {

    loadData();

  }, []);


  // =====================================================
  // ASSIGN MANAGER
  // =====================================================

  const handleManagerChange = async (
    employeeId,
    managerId
  ) => {

    if (!managerId) {
      return;
    }


    try {

      setSaving(employeeId);

      setMessage("");

      setError("");


      const response =
        await API.put(
          `/manager-assignment/${employeeId}`,
          {
            managerId
          }
        );


      setMessage(
        response.data.message ||
        "Manager assigned successfully"
      );


      // Reload fresh data
      await loadData();


    } catch (err) {

      console.error(
        "Assign manager error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Failed to assign manager"
      );

    } finally {

      setSaving("");

    }

  };


  // =====================================================
  // REMOVE MANAGER
  // =====================================================

  const handleRemoveManager = async (
    employeeId
  ) => {

    try {

      setSaving(employeeId);

      setMessage("");

      setError("");


      const response =
        await API.delete(
          `/manager-assignment/${employeeId}`
        );


      setMessage(
        response.data.message ||
        "Manager removed successfully"
      );


      await loadData();


    } catch (err) {

      console.error(
        "Remove manager error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Failed to remove manager"
      );

    } finally {

      setSaving("");

    }

  };


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {

    return (

      <div className="assignment-loading">

        <RefreshCw
          size={22}
          className="spin"
        />

        Loading employees...

      </div>

    );

  }


  // =====================================================
  // UI
  // =====================================================

  return (

    <div className="assignment-page">


      {/* =================================================
          HEADER
      ================================================= */}

      <div className="assignment-header">

        <div>

          <div className="assignment-title">

            <div className="assignment-title-icon">
              <Users size={23} />
            </div>

            <div>

              <h1>
                Manager Assignment
              </h1>

              <p>
                Assign employees to their reporting managers.
              </p>

            </div>

          </div>

        </div>


        <button
          className="refresh-button"
          onClick={loadData}
        >

          <RefreshCw size={17} />

          Refresh

        </button>

      </div>


      {/* =================================================
          MESSAGE
      ================================================= */}

      {message && (

        <div className="success-message">

          <UserCheck size={18} />

          {message}

        </div>

      )}


      {error && (

        <div className="error-message">

          {error}

        </div>

      )}


      {/* =================================================
          SUMMARY
      ================================================= */}

      <div className="assignment-summary">


        <div className="summary-card">

          <div className="summary-icon blue">
            <Users size={21} />
          </div>

          <div>

            <span>
              Total Employees
            </span>

            <strong>
              {employees.length}
            </strong>

          </div>

        </div>


        <div className="summary-card">

          <div className="summary-icon green">
            <UserCheck size={21} />
          </div>

          <div>

            <span>
              Managers
            </span>

            <strong>
              {managers.length}
            </strong>

          </div>

        </div>


        <div className="summary-card">

          <div className="summary-icon orange">
            <UserRound size={21} />
          </div>

          <div>

            <span>
              Assigned
            </span>

            <strong>

              {
                employees.filter(
                  employee =>
                    employee.manager
                ).length
              }

            </strong>

          </div>

        </div>

      </div>


      {/* =================================================
          EMPLOYEE TABLE
      ================================================= */}

      <div className="assignment-card">


        <div className="assignment-card-header">

          <div>

            <h2>
              Employee Manager Assignment
            </h2>

            <p>
              Select a manager for each employee.
            </p>

          </div>

        </div>


        {employees.length === 0 ? (

          <div className="empty-assignment">

            <Users size={45} />

            <h3>
              No employees found
            </h3>

            <p>
              Employees will appear here after registration.
            </p>

          </div>

        ) : (

          <div className="assignment-table-wrapper">

            <table className="assignment-table">

              <thead>

                <tr>

                  <th>
                    Employee
                  </th>

                  <th>
                    Employee ID
                  </th>

                  <th>
                    Department
                  </th>

                  <th>
                    Designation
                  </th>

                  <th>
                    Manager
                  </th>

                  <th>
                    Action
                  </th>

                </tr>

              </thead>


              <tbody>

                {employees.map(
                  employee => (

                    <tr
                      key={
                        employee._id
                      }
                    >


                      {/* Employee */}

                      <td>

                        <div className="employee-cell">

                          <div className="employee-avatar">

                            {
                              employee.firstName
                                ?.charAt(0)
                                ?.toUpperCase()
                            }

                          </div>

                          <div>

                            <strong>

                              {
                                employee.firstName
                              }{" "}

                              {
                                employee.lastName
                              }

                            </strong>

                            <span>
                              {employee.email}
                            </span>

                          </div>

                        </div>

                      </td>


                      {/* ID */}

                      <td>

                        <span className="employee-code">

                          {
                            employee.employeeCode
                          }

                        </span>

                      </td>


                      {/* Department */}

                      <td>
                        {employee.department}
                      </td>


                      {/* Designation */}

                      <td>
                        {
                          employee.designation ||
                          "-"
                        }
                      </td>


                      {/* Manager */}

                      <td>

                        <select

                          value={
                            employee.manager?._id ||
                            ""
                          }

                          onChange={(e) =>
                            handleManagerChange(
                              employee._id,
                              e.target.value
                            )
                          }

                          disabled={
                            saving ===
                            employee._id
                          }

                        >

                          <option value="">
                            Select Manager
                          </option>


                          {managers
                            .filter(
                              manager =>
                                manager._id !==
                                employee._id
                            )
                            .map(
                              manager => (

                                <option
                                  key={
                                    manager._id
                                  }
                                  value={
                                    manager._id
                                  }
                                >

                                  {
                                    manager.firstName
                                  }{" "}

                                  {
                                    manager.lastName
                                  }

                                  {" ("}

                                  {
                                    manager.employeeCode
                                  }

                                  {")"}

                                </option>

                              )
                            )}

                        </select>

                      </td>


                      {/* Action */}

                      <td>

                        {employee.manager && (

                          <button
                            className="remove-manager-button"
                            disabled={
                              saving ===
                              employee._id
                            }
                            onClick={() =>
                              handleRemoveManager(
                                employee._id
                              )
                            }
                          >

                            Remove

                          </button>

                        )}

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>

  );

}


export default ManagerAssignment;