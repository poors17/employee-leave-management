import {
    useEffect,
    useState
  } from "react";
  
  import {
    Users,
    ShieldCheck,
    UserCog,
    UserCheck,
    UserX,
    RefreshCw,
    Trash2,
    Power,
    Shield,
    BriefcaseBusiness
  } from "lucide-react";
  
  import API from "../services/api";
  
  import "./AdminDashboard.css";
  
  
  function AdminDashboard() {
  
    const [dashboard, setDashboard] =
      useState(null);
  
    const [users, setUsers] =
      useState([]);
  
    const [loading, setLoading] =
      useState(true);
  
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
          dashboardResponse,
          usersResponse
        ] = await Promise.all([
  
          API.get(
            "/admin/dashboard"
          ),
  
          API.get(
            "/admin/users"
          )
  
        ]);
  
  
        setDashboard(
          dashboardResponse.data
        );
  
  
        setUsers(
          usersResponse.data.users || []
        );
  
  
      } catch (err) {
  
        console.error(
          "Admin dashboard error:",
          err
        );
  
  
        setError(
          err.response?.data?.message ||
          "Failed to load admin dashboard"
        );
  
  
      } finally {
  
        setLoading(false);
  
      }
  
    };
  
  
    useEffect(() => {
  
      loadData();
  
    }, []);
  
  
    // =====================================================
    // CHANGE ROLE
    // =====================================================
  
    const handleRoleChange = async (
      userId,
      role
    ) => {
  
      try {
  
        await API.put(
  
          `/admin/users/${userId}/role`,
  
          {
            role
          }
  
        );
  
  
        await loadData();
  
  
      } catch (err) {
  
        alert(
          err.response?.data?.message ||
          "Failed to update role"
        );
  
      }
  
    };
  
  
    // =====================================================
    // TOGGLE STATUS
    // =====================================================
  
    const handleStatusChange = async (
      user
    ) => {
  
      try {
  
        await API.put(
  
          `/admin/users/${user._id}/status`,
  
          {
            isActive:
              !user.isActive
          }
  
        );
  
  
        await loadData();
  
  
      } catch (err) {
  
        alert(
          err.response?.data?.message ||
          "Failed to update status"
        );
  
      }
  
    };
  
  
    // =====================================================
    // DELETE USER
    // =====================================================
  
    const handleDelete = async (
      user
    ) => {
  
      const confirmed =
        window.confirm(
  
          `Are you sure you want to delete ${user.username}?`
  
        );
  
  
      if (!confirmed) {
        return;
      }
  
  
      try {
  
        await API.delete(
  
          `/admin/users/${user._id}`
  
        );
  
  
        await loadData();
  
  
      } catch (err) {
  
        alert(
          err.response?.data?.message ||
          "Failed to delete user"
        );
  
      }
  
    };
  
  
    // =====================================================
    // LOGOUT
    // =====================================================
  
    const logout = () => {
  
      localStorage.removeItem(
        "token"
      );
  
      localStorage.removeItem(
        "user"
      );
  
      window.location.href = "/";
  
    };
  
  
    // =====================================================
    // LOADING
    // =====================================================
  
    if (loading) {
  
      return (
  
        <div className="admin-loading">
  
          <RefreshCw
            size={24}
            className="admin-loading-icon"
          />
  
          Loading Admin Dashboard...
  
        </div>
  
      );
  
    }
  
  
    // =====================================================
    // UI
    // =====================================================
  
    return (
  
      <div className="admin-layout">
  
  
        {/* =================================================
            SIDEBAR
        ================================================= */}
  
        <aside className="admin-sidebar">
  
  
          <div className="admin-brand">
  
            <div className="admin-brand-icon">
  
              <ShieldCheck
                size={23}
              />
  
            </div>
  
  
            <div>
  
              <strong>
                ELMS
              </strong>
  
              <span>
                Admin Portal
              </span>
  
            </div>
  
          </div>
  
  
          <div className="admin-menu-title">
            ADMIN MENU
          </div>
  
  
          <nav className="admin-nav">
  
            <button className="admin-nav-item active">
  
              <Shield
                size={18}
              />
  
              Overview
  
            </button>
  
  
            <button
              className="admin-nav-item"
              onClick={() =>
                document
                  .getElementById(
                    "user-management"
                  )
                  ?.scrollIntoView({
                    behavior: "smooth"
                  })
              }
            >
  
              <Users
                size={18}
              />
  
              User Management
  
            </button>
  
  
            <button
              className="admin-nav-item"
              onClick={() =>
                window.location.href =
                  "/hr-dashboard"
              }
            >
  
              <BriefcaseBusiness
                size={18}
              />
  
              Employees
  
            </button>
  
          </nav>
  
  
          <button
            className="admin-logout"
            onClick={logout}
          >
  
            <UserX
              size={18}
            />
  
            Logout
  
          </button>
  
  
        </aside>
  
  
        {/* =================================================
            MAIN
        ================================================= */}
  
        <main className="admin-main">
  
  
          {/* HEADER */}
  
          <header className="admin-header">
  
            <div>
  
              <h1>
                Admin Overview
              </h1>
  
              <p>
                Manage users, roles and system access.
              </p>
  
            </div>
  
  
            <button
              className="admin-refresh"
              onClick={loadData}
            >
  
              <RefreshCw
                size={16}
              />
  
              Refresh
  
            </button>
  
          </header>
  
  
          {/* ERROR */}
  
          {error && (
  
            <div className="admin-error">
  
              {error}
  
            </div>
  
          )}
  
  
          {/* =================================================
              STAT CARDS
          ================================================= */}
  
          <section className="admin-stats">
  
  
            <StatCard
              icon={<Users size={22} />}
              title="Total Users"
              value={
                dashboard?.totalUsers || 0
              }
              type="blue"
            />
  
  
            <StatCard
              icon={<UserCheck size={22} />}
              title="Active Users"
              value={
                dashboard?.activeUsers || 0
              }
              type="green"
            />
  
  
            <StatCard
              icon={<UserX size={22} />}
              title="Inactive Users"
              value={
                dashboard?.inactiveUsers || 0
              }
              type="red"
            />
  
  
            <StatCard
              icon={<ShieldCheck size={22} />}
              title="Administrators"
              value={
                dashboard?.roleCounts?.ADMIN ||
                0
              }
              type="purple"
            />
  
  
            <StatCard
              icon={<UserCog size={22} />}
              title="HR Users"
              value={
                dashboard?.roleCounts?.HR ||
                0
              }
              type="orange"
            />
  
  
            <StatCard
              icon={<BriefcaseBusiness size={22} />}
              title="Managers"
              value={
                dashboard?.roleCounts?.MANAGER ||
                0
              }
              type="cyan"
            />
  
          </section>
  
  
          {/* =================================================
              SYSTEM SUMMARY
          ================================================= */}
  
          <section className="admin-summary">
  
  
            <div className="summary-card">
  
              <div className="summary-icon blue">
  
                <Users size={22} />
  
              </div>
  
              <div>
  
                <span>
                  Employees
                </span>
  
                <strong>
                  {
                    dashboard?.totalEmployees ||
                    0
                  }
                </strong>
  
              </div>
  
            </div>
  
  
            <div className="summary-card">
  
              <div className="summary-icon green">
  
                <UserCheck size={22} />
  
              </div>
  
              <div>
  
                <span>
                  Active Employees
                </span>
  
                <strong>
                  {
                    dashboard?.activeEmployees ||
                    0
                  }
                </strong>
  
              </div>
  
            </div>
  
  
            <div className="summary-card">
  
              <div className="summary-icon purple">
  
                <UserCog size={22} />
  
              </div>
  
              <div>
  
                <span>
                  Employee Accounts
                </span>
  
                <strong>
                  {
                    dashboard?.roleCounts?.EMPLOYEE ||
                    0
                  }
                </strong>
  
              </div>
  
            </div>
  
  
          </section>
  
  
          {/* =================================================
              USER MANAGEMENT
          ================================================= */}
  
          <section
            className="admin-section"
            id="user-management"
          >
  
  
            <div className="admin-section-header">
  
              <div>
  
                <h2>
                  User Management
                </h2>
  
                <p>
                  Manage system users and their access roles.
                </p>
  
              </div>
  
  
              <div className="user-count">
  
                <Users size={17} />
  
                {users.length} Users
  
              </div>
  
            </div>
  
  
            <div className="admin-table-wrapper">
  
              <table className="admin-table">
  
                <thead>
  
                  <tr>
  
                    <th>
                      User
                    </th>
  
                    <th>
                      Employee
                    </th>
  
                    <th>
                      Role
                    </th>
  
                    <th>
                      Status
                    </th>
  
                    <th>
                      Created
                    </th>
  
                    <th>
                      Actions
                    </th>
  
                  </tr>
  
                </thead>
  
  
                <tbody>
  
                  {users.length === 0 ? (
  
                    <tr>
  
                      <td
                        colSpan="6"
                        className="empty-users"
                      >
  
                        <Users
                          size={40}
                        />
  
                        <strong>
                          No users found
                        </strong>
  
                        <span>
                          User accounts will appear here.
                        </span>
  
                      </td>
  
                    </tr>
  
                  ) : (
  
                    users.map(user => {
  
                      const employee =
                        user.employeeId;
  
  
                      return (
  
                        <tr
                          key={
                            user._id
                          }
                        >
  
  
                          {/* USER */}
  
                          <td>
  
                            <div className="user-info">
  
                              <div className="user-avatar">
  
                                {user.username
                                  ?.charAt(0)
                                  .toUpperCase()}
  
                              </div>
  
  
                              <div>
  
                                <strong>
                                  {
                                    user.username
                                  }
                                </strong>
  
                                <small>
                                  User Account
                                </small>
  
                              </div>
  
                            </div>
  
                          </td>
  
  
                          {/* EMPLOYEE */}
  
                          <td>
  
                            {employee ? (
  
                              <div className="employee-info">
  
                                <strong>
  
                                  {
                                    employee.firstName
                                  }{" "}
  
                                  {
                                    employee.lastName
                                  }
  
                                </strong>
  
                                <small>
  
                                  {
                                    employee.employeeCode
                                  }
  
                                </small>
  
                              </div>
  
                            ) : (
  
                              <span className="not-linked">
                                Not linked
                              </span>
  
                            )}
  
                          </td>
  
  
                          {/* ROLE */}
  
                          <td>
  
                            <select
                              className="role-select"
                              value={
                                user.role
                              }
                              onChange={e =>
                                handleRoleChange(
                                  user._id,
                                  e.target.value
                                )
                              }
                            >
  
                              <option value="ADMIN">
                                ADMIN
                              </option>
  
                              <option value="HR">
                                HR
                              </option>
  
                              <option value="MANAGER">
                                MANAGER
                              </option>
  
                              <option value="EMPLOYEE">
                                EMPLOYEE
                              </option>
  
                            </select>
  
                          </td>
  
  
                          {/* STATUS */}
  
                          <td>
  
                            <span
                              className={
                                user.isActive
                                  ? "status-active"
                                  : "status-inactive"
                              }
                            >
  
                              {user.isActive
                                ? "ACTIVE"
                                : "INACTIVE"}
  
                            </span>
  
                          </td>
  
  
                          {/* CREATED */}
  
                          <td>
  
                            {user.createdAt
                              ? new Date(
                                  user.createdAt
                                ).toLocaleDateString(
                                  "en-IN"
                                )
                              : "-"}
  
                          </td>
  
  
                          {/* ACTIONS */}
  
                          <td>
  
                            <div className="user-actions">
  
  
                              <button
                                className={
                                  user.isActive
                                    ? "action-btn deactivate"
                                    : "action-btn activate"
                                }
                                title={
                                  user.isActive
                                    ? "Deactivate"
                                    : "Activate"
                                }
                                onClick={() =>
                                  handleStatusChange(
                                    user
                                  )
                                }
                              >
  
                                <Power
                                  size={16}
                                />
  
                              </button>
  
  
                              <button
                                className="action-btn delete"
                                title="Delete"
                                onClick={() =>
                                  handleDelete(
                                    user
                                  )
                                }
                              >
  
                                <Trash2
                                  size={16}
                                />
  
                              </button>
  
  
                            </div>
  
                          </td>
  
  
                        </tr>
  
                      );
  
                    })
  
                  )}
  
                </tbody>
  
              </table>
  
            </div>
  
  
          </section>
  
  
        </main>
  
      </div>
  
    );
  
  }
  
  
  // =====================================================
  // STAT CARD
  // =====================================================
  
  function StatCard({
    icon,
    title,
    value,
    type
  }) {
  
    return (
  
      <div className="admin-stat-card">
  
        <div
          className={`admin-stat-icon ${type}`}
        >
  
          {icon}
  
        </div>
  
  
        <div className="admin-stat-content">
  
          <span>
            {title}
          </span>
  
          <strong>
            {value}
          </strong>
  
        </div>
  
      </div>
  
    );
  
  }
  
  
  export default AdminDashboard;