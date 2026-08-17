import { useEffect, useState } from "react";

import {
  Users,
  UserCheck,
  UserX,
  UserPlus,
  Clock,
  UserRoundCog,
  RefreshCw,
  Plus,
  Trash2,
  X,
  Save,
  Search
} from "lucide-react";

import API from "../services/api";

import "./HRDashboard.css";


function HRDashboard() {

  const [employees, setEmployees] = useState([]);

  const [managers, setManagers] = useState([]);

  const [pendingRequests, setPendingRequests] = useState(0);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [selectedManagers, setSelectedManagers] = useState({});

  const [savingId, setSavingId] = useState(null);

  const [showAddManager, setShowAddManager] = useState(false);

  const [addingManager, setAddingManager] = useState(false);


  const [managerForm, setManagerForm] = useState({

    employeeCode: "",

    firstName: "",

    lastName: "",

    email: "",

    phone: "",

    department: "",

    designation: "",

    joiningDate: "",

    status: "ACTIVE"

  });


  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );


  // =====================================================
  // LOAD DATA
  // =====================================================

  const loadData = async () => {

    try {

      setLoading(true);

      setError("");


      // -----------------------------------------------
      // Employees
      // -----------------------------------------------

      const employeeResponse =
        await API.get("/employees");


      const employeeData =
        employeeResponse.data || [];


      setEmployees(employeeData);


      // -----------------------------------------------
      // Managers
      // -----------------------------------------------

      const managerData =
        employeeData.filter((employee) => {

          const designation =
            employee.designation?.toLowerCase() || "";

          return (
            designation.includes("manager") &&
            employee.status === "ACTIVE"
          );

        });


      setManagers(managerData);


      // -----------------------------------------------
      // Leave Requests
      // -----------------------------------------------

      try {

        const leaveResponse =
          await API.get("/leave-requests");


        const leaveData =
          Array.isArray(leaveResponse.data)
            ? leaveResponse.data
            : leaveResponse.data?.requests || [];


        const pending =
          leaveData.filter(
            (request) =>
              request.status === "PENDING"
          ).length;


        setPendingRequests(pending);

      } catch (leaveError) {

        console.log(
          "Leave request loading skipped:",
          leaveError.message
        );

        setPendingRequests(0);

      }


      // -----------------------------------------------
      // Existing manager selections
      // -----------------------------------------------

      const managerSelections = {};


      employeeData.forEach((employee) => {

        if (employee.manager?._id) {

          managerSelections[employee._id] =
            employee.manager._id;

        }

      });


      setSelectedManagers(managerSelections);


    } catch (err) {

      console.error(
        "HR dashboard error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Failed to fetch employees"
      );

    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {

    loadData();

  }, []);


  // =====================================================
  // CALCULATIONS
  // =====================================================

  const totalEmployees =
    employees.length;


  const activeEmployees =
    employees.filter(
      (employee) =>
        employee.status === "ACTIVE"
    ).length;


  const activeManagers =
    managers.length;


  const assignedEmployees =
    employees.filter(
      (employee) =>
        employee.manager
    ).length;


  const unassignedEmployees =
    employees.filter(
      (employee) =>
        !employee.manager
    ).length;


  // =====================================================
  // SEARCH
  // =====================================================

  const filteredEmployees =
    employees.filter((employee) => {

      const searchText =
        search.toLowerCase().trim();


      if (!searchText) {
        return true;
      }


      const name =
        `${employee.firstName || ""} ${employee.lastName || ""}`
          .toLowerCase();


      const code =
        employee.employeeCode
          ?.toLowerCase() || "";


      const department =
        employee.department
          ?.toLowerCase() || "";


      const designation =
        employee.designation
          ?.toLowerCase() || "";


      return (
        name.includes(searchText) ||
        code.includes(searchText) ||
        department.includes(searchText) ||
        designation.includes(searchText)
      );

    });


  // =====================================================
  // SELECT MANAGER
  // =====================================================

  const handleManagerChange = (
    employeeId,
    managerId
  ) => {

    setSelectedManagers((previous) => ({

      ...previous,

      [employeeId]:
        managerId

    }));

  };


  // =====================================================
  // ASSIGN MANAGER
  // =====================================================

  const handleAssignManager = async (
    employeeId
  ) => {

    const managerId =
      selectedManagers[employeeId];


    if (!managerId) {

      alert("Please select a manager.");

      return;

    }


    try {

      setSavingId(employeeId);


      await API.put(
        `/employees/${employeeId}`,
        {
          manager: managerId
        }
      );


      await loadData();


      alert(
        "Manager assigned successfully."
      );


    } catch (err) {

      console.error(
        "Assign manager error:",
        err
      );


      alert(
        err.response?.data?.message ||
        "Failed to assign manager."
      );

    } finally {

      setSavingId(null);

    }

  };


  // =====================================================
  // REMOVE MANAGER
  // =====================================================

  const handleRemoveManager = async (
    employeeId
  ) => {

    const confirmRemove =
      window.confirm(
        "Are you sure you want to remove this manager assignment?"
      );


    if (!confirmRemove) {
      return;
    }


    try {

      setSavingId(employeeId);


      await API.put(
        `/employees/${employeeId}`,
        {
          manager: null
        }
      );


      await loadData();


    } catch (err) {

      console.error(
        "Remove manager error:",
        err
      );


      alert(
        err.response?.data?.message ||
        "Failed to remove manager."
      );

    } finally {

      setSavingId(null);

    }

  };


  // =====================================================
  // MANAGER FORM CHANGE
  // =====================================================

  const handleManagerFormChange = (e) => {

    setManagerForm({

      ...managerForm,

      [e.target.name]:
        e.target.value

    });

  };


  // =====================================================
  // ADD MANAGER
  // =====================================================

  const handleAddManager = async (e) => {

    e.preventDefault();


    if (
      !managerForm.employeeCode ||
      !managerForm.firstName ||
      !managerForm.lastName ||
      !managerForm.email ||
      !managerForm.department ||
      !managerForm.joiningDate
    ) {

      alert(
        "Please fill all required fields."
      );

      return;

    }


    try {

      setAddingManager(true);


      await API.post(
        "/employees",
        {
          ...managerForm,

          designation:
            managerForm.designation ||
            "Manager",

          status: "ACTIVE"

        }
      );


      alert(
        "Manager created successfully."
      );


      setManagerForm({

        employeeCode: "",

        firstName: "",

        lastName: "",

        email: "",

        phone: "",

        department: "",

        designation: "",

        joiningDate: "",

        status: "ACTIVE"

      });


      setShowAddManager(false);


      await loadData();


    } catch (err) {

      console.error(
        "Add manager error:",
        err
      );


      alert(
        err.response?.data?.message ||
        "Failed to create manager."
      );

    } finally {

      setAddingManager(false);

    }

  };


  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {

    localStorage.removeItem("token");

    localStorage.removeItem("user");

    window.location.href = "/";

  };


  // =====================================================
  // INITIAL
  // =====================================================

  if (loading) {

    return (

      <div className="hr-page">

        <div className="hr-loading">

          <RefreshCw
            size={24}
            className="loading-spin"
          />

          <span>
            Loading HR dashboard...
          </span>

        </div>

      </div>

    );

  }


  // =====================================================
  // UI
  // =====================================================

  return (

    <div className="hr-page">


      {/* =================================================
          HEADER
      ================================================= */}

      <header className="hr-header">

        <div>

          <h1>
            HR Dashboard
          </h1>

          <p>
            Welcome back,{" "}
            <strong>
              {user.username || "HR"}
            </strong>
            . Manage employees, attendance and leave.
          </p>

        </div>


        <button
          className="refresh-btn"
          onClick={loadData}
        >

          <RefreshCw size={16} />

          Refresh

        </button>

      </header>


      {/* =================================================
          ERROR
      ================================================= */}

      {error && (

        <div className="error-box">

          {error}

        </div>

      )}


      {/* =================================================
          STAT CARDS
      ================================================= */}

      <section className="stats-grid">


        <StatCard
          icon={<Users size={23} />}
          title="Total Employees"
          value={totalEmployees}
          type="blue"
        />


        <StatCard
          icon={<UserCheck size={23} />}
          title="Active Employees"
          value={activeEmployees}
          type="green"
        />


        <StatCard
          icon={<UserRoundCog size={23} />}
          title="Active Managers"
          value={activeManagers}
          type="purple"
        />


        <StatCard
          icon={<UserPlus size={23} />}
          title="Assigned Employees"
          value={assignedEmployees}
          type="cyan"
        />


        <StatCard
          icon={<UserX size={23} />}
          title="Unassigned Employees"
          value={unassignedEmployees}
          type="red"
        />


        <StatCard
          icon={<Clock size={23} />}
          title="Pending Requests"
          value={pendingRequests}
          type="orange"
        />


      </section>


      {/* =================================================
          EMPLOYEE MANAGEMENT
      ================================================= */}

      <section className="management-card">


        {/* HEADER */}

        <div className="management-header">

          <div className="management-title">

            <div className="management-icon">

              <Users size={21} />

            </div>


            <div>

              <h2>
                Employee Management
              </h2>

              <p>
                Assign employees to their reporting managers.
              </p>

            </div>

          </div>


          <button
            className="add-manager-btn"
            onClick={() =>
              setShowAddManager(true)
            }
          >

            <Plus size={17} />

            Add Manager

          </button>

        </div>


        {/* SEARCH */}

        <div className="table-toolbar">

          <div className="search-box">

            <Search size={17} />

            <input
              type="text"
              placeholder="Search employees..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

          </div>


          <span className="employee-count">

            {filteredEmployees.length} Employees

          </span>

        </div>


        {/* TABLE */}

        <div className="table-container">

          {filteredEmployees.length === 0 ? (

            <div className="empty-state">

              <Users size={48} />

              <h3>
                No employees found
              </h3>

              <p>
                Employee records will appear here.
              </p>

            </div>

          ) : (

            <table className="employee-table">

              <thead>

                <tr>

                  <th>
                    EMPLOYEE
                  </th>

                  <th>
                    DEPARTMENT
                  </th>

                  <th>
                    DESIGNATION
                  </th>

                  <th>
                    MANAGER
                  </th>

                  <th>
                    ASSIGN
                  </th>

                  <th>
                    STATUS
                  </th>

                </tr>

              </thead>


              <tbody>

                {filteredEmployees.map(
                  (employee) => (

                    <tr
                      key={employee._id}
                    >


                      {/* EMPLOYEE */}

                      <td>

                        <div className="employee-cell">

                          <div className="avatar">

                            {(
                              employee.firstName
                                ?.charAt(0) ||
                              "E"
                            ).toUpperCase()}

                          </div>


                          <div>

                            <div className="employee-name">

                              {employee.firstName}{" "}
                              {employee.lastName}

                            </div>

                            <div className="employee-code">

                              {employee.employeeCode}

                            </div>

                          </div>

                        </div>

                      </td>


                      {/* DEPARTMENT */}

                      <td>

                        {employee.department ||
                          "—"}

                      </td>


                      {/* DESIGNATION */}

                      <td>

                        {employee.designation ||
                          "Employee"}

                      </td>


                      {/* CURRENT MANAGER */}

                      <td>

                        {employee.manager ? (

                          <div className="manager-current">

                            <strong>

                              {employee.manager.firstName}{" "}
                              {employee.manager.lastName}

                            </strong>

                            <small>

                              {employee.manager.employeeCode}

                            </small>

                          </div>

                        ) : (

                          <span className="not-assigned">

                            Not assigned

                          </span>

                        )}

                      </td>


                      {/* ASSIGN */}

                      <td>

                        <div className="assign-cell">

                          <select
                            value={
                              selectedManagers[
                                employee._id
                              ] || ""
                            }

                            onChange={(e) =>
                              handleManagerChange(
                                employee._id,
                                e.target.value
                              )
                            }

                            className="manager-select"
                          >

                            <option value="">
                              Select manager
                            </option>


                            {managers

                              .filter(
                                (manager) =>
                                  manager._id !==
                                  employee._id
                              )

                              .map(
                                (manager) => (

                                  <option
                                    key={
                                      manager._id
                                    }
                                    value={
                                      manager._id
                                    }
                                  >

                                    {manager.firstName}{" "}
                                    {manager.lastName}

                                  </option>

                                )
                              )}

                          </select>


                          <button
                            className="save-btn"
                            disabled={
                              savingId ===
                              employee._id ||
                              !selectedManagers[
                                employee._id
                              ]
                            }

                            onClick={() =>
                              handleAssignManager(
                                employee._id
                              )
                            }
                          >

                            {savingId ===
                            employee._id ? (

                              <RefreshCw
                                size={14}
                                className="loading-spin"
                              />

                            ) : (

                              <Save size={14} />

                            )}

                            Save

                          </button>


                          {employee.manager && (

                            <button
                              className="remove-btn"
                              title="Remove manager"
                              disabled={
                                savingId ===
                                employee._id
                              }

                              onClick={() =>
                                handleRemoveManager(
                                  employee._id
                                )
                              }
                            >

                              <Trash2
                                size={15}
                              />

                            </button>

                          )}

                        </div>

                      </td>


                      {/* STATUS */}

                      <td>

                        <span
                          className={
                            employee.status ===
                            "ACTIVE"
                              ? "status active"
                              : "status inactive"
                          }
                        >

                          {employee.status}

                        </span>

                      </td>


                    </tr>

                  )
                )}

              </tbody>

            </table>

          )}

        </div>

      </section>


      {/* =================================================
          HR MANAGEMENT
      ================================================= */}

      <section className="hr-management-card">

        <div className="section-heading">

          <div>

            <h2>
              HR Management
            </h2>

            <p>
              Manage employees, attendance, leave balances,
              holidays and organizational reports.
            </p>

          </div>

        </div>


        <div className="management-options">

          <div className="management-option">

            <Users size={20} />

            <div>

              <strong>
                Employees
              </strong>

              <span>
                {totalEmployees} employee records
              </span>

            </div>

          </div>


          <div className="management-option">

            <UserRoundCog size={20} />

            <div>

              <strong>
                Managers
              </strong>

              <span>
                {activeManagers} active managers
              </span>

            </div>

          </div>


          <div className="management-option">

            <Clock size={20} />

            <div>

              <strong>
                Leave Requests
              </strong>

              <span>
                {pendingRequests} pending requests
              </span>

            </div>

          </div>

        </div>

      </section>


      {/* =================================================
          ADD MANAGER MODAL
      ================================================= */}

      {showAddManager && (

        <div
          className="modal-overlay"
          onClick={() =>
            setShowAddManager(false)
          }
        >

          <div
            className="modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >


            {/* MODAL HEADER */}

            <div className="modal-header">

              <div>

                <h2>
                  Add Manager
                </h2>

                <p>
                  Create a new manager employee record.
                </p>

              </div>


              <button
                className="close-btn"
                onClick={() =>
                  setShowAddManager(false)
                }
              >

                <X size={19} />

              </button>

            </div>


            {/* FORM */}

            <form
              onSubmit={handleAddManager}
              className="manager-form"
            >


              <div className="form-grid">


                <FormInput
                  label="Employee Code *"
                  name="employeeCode"
                  placeholder="EMP003"
                  value={
                    managerForm.employeeCode
                  }
                  onChange={
                    handleManagerFormChange
                  }
                />


                <FormInput
                  label="First Name *"
                  name="firstName"
                  placeholder="John"
                  value={
                    managerForm.firstName
                  }
                  onChange={
                    handleManagerFormChange
                  }
                />


                <FormInput
                  label="Last Name *"
                  name="lastName"
                  placeholder="Peter"
                  value={
                    managerForm.lastName
                  }
                  onChange={
                    handleManagerFormChange
                  }
                />


                <FormInput
                  label="Email *"
                  name="email"
                  type="email"
                  placeholder="manager@gmail.com"
                  value={
                    managerForm.email
                  }
                  onChange={
                    handleManagerFormChange
                  }
                />


                <FormInput
                  label="Phone"
                  name="phone"
                  placeholder="9876543210"
                  value={
                    managerForm.phone
                  }
                  onChange={
                    handleManagerFormChange
                  }
                />


                <FormInput
                  label="Department *"
                  name="department"
                  placeholder="IT"
                  value={
                    managerForm.department
                  }
                  onChange={
                    handleManagerFormChange
                  }
                />


                <FormInput
                  label="Designation"
                  name="designation"
                  placeholder="Cloud Manager"
                  value={
                    managerForm.designation
                  }
                  onChange={
                    handleManagerFormChange
                  }
                />


                <FormInput
                  label="Joining Date *"
                  name="joiningDate"
                  type="date"
                  value={
                    managerForm.joiningDate
                  }
                  onChange={
                    handleManagerFormChange
                  }
                />


              </div>


              {/* BUTTONS */}

              <div className="modal-footer">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() =>
                    setShowAddManager(false)
                  }
                >

                  Cancel

                </button>


                <button
                  type="submit"
                  className="create-btn"
                  disabled={addingManager}
                >

                  {addingManager ? (

                    <>
                      <RefreshCw
                        size={15}
                        className="loading-spin"
                      />

                      Creating...

                    </>

                  ) : (

                    <>
                      <UserPlus size={15} />

                      Create Manager

                    </>

                  )}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>

  );

}


/* =========================================================
   STAT CARD COMPONENT
   ========================================================= */

function StatCard({
  icon,
  title,
  value,
  type
}) {

  return (

    <div className="stat-card">

      <div
        className={`stat-icon ${type}`}
      >

        {icon}

      </div>


      <div className="stat-content">

        <div className="stat-title">
          {title}
        </div>

        <div className="stat-value">
          {value}
        </div>

      </div>

    </div>

  );

}


/* =========================================================
   FORM INPUT
   ========================================================= */

function FormInput({
  label,
  name,
  type = "text",
  placeholder,
  value,
  onChange
}) {

  return (

    <div className="form-group">

      <label htmlFor={name}>
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />

    </div>

  );

}


export default HRDashboard;