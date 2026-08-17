import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  User,
  Lock,
  ArrowRight,
  Check,
  Briefcase,
  Mail,
  Phone,
  CalendarDays
} from "lucide-react";

import API from "../services/api";

function Register() {
  const navigate = useNavigate();

  // ==========================================
  // FORM DATA
  // ==========================================

  const [formData, setFormData] = useState({
    username: "",
    password: "",

    // ROLE
    role: "EMPLOYEE",

    // EMPLOYEE DETAILS
    employeeId: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    department: "",
    designation: "",
    joiningDate: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);


  // ==========================================
  // HANDLE INPUT CHANGE
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    setError("");
    setSuccess("");
  };


  // ==========================================
  // VALIDATION
  // ==========================================

  const validateForm = () => {

    if (!formData.username.trim()) {
      return "Please enter username.";
    }

    if (!formData.password) {
      return "Please enter password.";
    }

    if (!formData.role) {
      return "Please select a role.";
    }

    // Employee ID is required ONLY for EMPLOYEE
    if (
      formData.role === "EMPLOYEE" &&
      !formData.employeeId.trim()
    ) {
      return "Please enter Employee ID.";
    }

    if (!formData.firstName.trim()) {
      return "Please enter first name.";
    }

    if (!formData.lastName.trim()) {
      return "Please enter last name.";
    }

    if (!formData.email.trim()) {
      return "Please enter email.";
    }

    if (!formData.department.trim()) {
      return "Please enter department.";
    }

    if (!formData.designation.trim()) {
      return "Please enter designation.";
    }

    if (!formData.joiningDate) {
      return "Please select joining date.";
    }

    return "";
  };


  // ==========================================
  // REGISTER
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {

      setLoading(true);

      // ==========================================
      // CREATE PAYLOAD
      // ==========================================

      const payload = {
        username: formData.username.trim(),

        password: formData.password,

        role: formData.role,

        // Employee ID only for EMPLOYEE
        employeeId:
          formData.role === "EMPLOYEE"
            ? formData.employeeId.trim().toUpperCase()
            : "",

        firstName:
          formData.firstName.trim(),

        lastName:
          formData.lastName.trim(),

        email:
          formData.email.trim().toLowerCase(),

        phone:
          formData.phone.trim(),

        department:
          formData.department.trim(),

        designation:
          formData.designation.trim(),

        joiningDate:
          formData.joiningDate
      };


      console.log(
        "Registration data:",
        payload
      );


      // ==========================================
      // API CALL
      // ==========================================

      const response = await API.post(
        "/auth/register",
        payload
      );


      // ==========================================
      // SUCCESS
      // ==========================================

      setSuccess(
        response.data?.message ||
        "Registration successful!"
      );


      // ==========================================
      // CLEAR FORM
      // ==========================================

      setFormData({
        username: "",
        password: "",
        role: "EMPLOYEE",
        employeeId: "",
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        department: "",
        designation: "",
        joiningDate: ""
      });


      // ==========================================
      // GO TO LOGIN
      // ==========================================

      setTimeout(() => {
        navigate("/");
      }, 1500);


    } catch (error) {

      console.error(
        "Registration error:",
        error
      );

      setError(
        error.response?.data?.message ||
        "Registration failed. Please try again."
      );

    } finally {

      setLoading(false);

    }
  };


  return (

    <div className="auth-page">

      {/* =================================================
          LEFT SIDE
      ================================================= */}

      <section className="auth-left">

        <div className="brand">

          <div className="brand-icon">

            <span
              style={{
                fontSize: "22px"
              }}
            >
              ▣
            </span>

          </div>

          <span>ELMS</span>

        </div>


        <div className="hero-content">

          <div className="hero-badge">
            EMPLOYEE MANAGEMENT PLATFORM
          </div>


          <h1>

            Create your

            <span>
              ELMS Account
            </span>

          </h1>


          <p className="hero-description">

            Register your employee account and
            access attendance, leave management,
            approvals and employee services.

          </p>


          <div className="feature-list">


            <div className="feature">

              <div className="feature-icon">

                <Check size={18} />

              </div>

              <div>

                <strong>
                  Role Based Workspace
                </strong>

                <small>
                  Access Employee, Manager, HR or Admin workspace.
                </small>

              </div>

            </div>


            <div className="feature">

              <div className="feature-icon">

                <Check size={18} />

              </div>

              <div>

                <strong>
                  Attendance Management
                </strong>

                <small>
                  Track employee attendance easily.
                </small>

              </div>

            </div>


            <div className="feature">

              <div className="feature-icon">

                <Check size={18} />

              </div>

              <div>

                <strong>
                  Leave Management
                </strong>

                <small>
                  Apply, approve and track leave requests.
                </small>

              </div>

            </div>

          </div>

        </div>


        <div className="left-footer">

          © 2026 Employee Leave Management System

        </div>

      </section>


      {/* =================================================
          RIGHT SIDE
      ================================================= */}

      <section className="auth-right">

        <div
          className="login-card"
          style={{
            maxWidth: "560px"
          }}
        >


          {/* HEADER */}

          <div className="login-header">

            <h2>
              Create your account
            </h2>

            <p>
              Enter your details to register with ELMS.
            </p>

          </div>


          {/* ERROR */}

          {error && (

            <div
              className="error-message"
              style={{
                marginBottom: "18px"
              }}
            >

              {error}

            </div>

          )}


          {/* SUCCESS */}

          {success && (

            <div
              style={{
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
                color: "#15803d",
                padding: "12px 14px",
                borderRadius: "9px",
                marginBottom: "18px",
                fontSize: "13px"
              }}
            >

              {success}

            </div>

          )}


          <form onSubmit={handleSubmit}>


            {/* =================================================
                USERNAME
            ================================================= */}

            <div className="form-group">

              <label htmlFor="username">
                Username
              </label>

              <div className="input-wrapper">

                <User size={18} />

                <input
                  id="username"
                  type="text"
                  name="username"
                  placeholder="Enter username"
                  value={formData.username}
                  onChange={handleChange}
                  autoComplete="username"
                />

              </div>

            </div>


            {/* =================================================
                PASSWORD
            ================================================= */}

            <div className="form-group">

              <label htmlFor="password">
                Password
              </label>

              <div className="input-wrapper">

                <Lock size={18} />

                <input
                  id="password"
                  type="password"
                  name="password"
                  placeholder="Enter password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                />

              </div>

            </div>


            {/* =================================================
                ROLE
            ================================================= */}

            <div className="form-group">

              <label htmlFor="role">
                Account Role
              </label>

              <div
                className="input-wrapper"
                style={{
                  display: "flex",
                  alignItems: "center",
                  minHeight: "44px"
                }}
              >

                <Briefcase
                  size={18}
                  style={{
                    flexShrink: 0
                  }}
                />

                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  style={{
                    flex: 1,
                    width: "100%",
                    minWidth: 0,
                    height: "42px",
                    border: "none",
                    outline: "none",
                    background: "#ffffff",
                    color: "#111827",
                    fontSize: "14px",
                    cursor: "pointer"
                  }}
                >

                  <option value="EMPLOYEE">
                    Employee
                  </option>

                  <option value="MANAGER">
                    Manager
                  </option>

                  <option value="HR">
                    HR
                  </option>

                  <option value="ADMIN">
                    Admin
                  </option>

                </select>

              </div>

            </div>


            {/* =================================================
                EMPLOYEE ID
                ONLY EMPLOYEE
            ================================================= */}

            {formData.role === "EMPLOYEE" && (

              <div className="form-group">

                <label htmlFor="employeeId">
                  Employee ID
                </label>

                <div className="input-wrapper">

                  <Briefcase size={18} />

                  <input
                    id="employeeId"
                    type="text"
                    name="employeeId"
                    placeholder="e.g. EMP001"
                    value={formData.employeeId}
                    onChange={handleChange}
                    style={{
                      textTransform: "uppercase"
                    }}
                  />

                </div>

              </div>

            )}


            {/* =================================================
                FIRST NAME
            ================================================= */}

            <div className="form-group">

              <label htmlFor="firstName">
                First Name
              </label>

              <div className="input-wrapper">

                <User size={18} />

                <input
                  id="firstName"
                  type="text"
                  name="firstName"
                  placeholder="Enter first name"
                  value={formData.firstName}
                  onChange={handleChange}
                />

              </div>

            </div>


            {/* =================================================
                LAST NAME
            ================================================= */}

            <div className="form-group">

              <label htmlFor="lastName">
                Last Name
              </label>

              <div className="input-wrapper">

                <User size={18} />

                <input
                  id="lastName"
                  type="text"
                  name="lastName"
                  placeholder="Enter last name"
                  value={formData.lastName}
                  onChange={handleChange}
                />

              </div>

            </div>


            {/* =================================================
                EMAIL
            ================================================= */}

            <div className="form-group">

              <label htmlFor="email">
                Email
              </label>

              <div className="input-wrapper">

                <Mail size={18} />

                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="Enter email address"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                />

              </div>

            </div>


            {/* =================================================
                PHONE
            ================================================= */}

            <div className="form-group">

              <label htmlFor="phone">

                Phone

                <span
                  style={{
                    color: "#94a3b8",
                    fontWeight: "400",
                    marginLeft: "5px"
                  }}
                >
                  (Optional)
                </span>

              </label>

              <div className="input-wrapper">

                <Phone size={18} />

                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  placeholder="Enter phone number"
                  value={formData.phone}
                  onChange={handleChange}
                />

              </div>

            </div>


            {/* =================================================
                DEPARTMENT
            ================================================= */}

            <div className="form-group">

              <label htmlFor="department">
                Department
              </label>

              <div className="input-wrapper">

                <Briefcase size={18} />

                <input
                  id="department"
                  type="text"
                  name="department"
                  placeholder="e.g. IT"
                  value={formData.department}
                  onChange={handleChange}
                />

              </div>

            </div>


            {/* =================================================
                DESIGNATION
            ================================================= */}

            <div className="form-group">

              <label htmlFor="designation">
                Designation
              </label>

              <div className="input-wrapper">

                <Briefcase size={18} />

                <input
                  id="designation"
                  type="text"
                  name="designation"
                  placeholder="e.g. Software Developer"
                  value={formData.designation}
                  onChange={handleChange}
                />

              </div>

            </div>


            {/* =================================================
                JOINING DATE
            ================================================= */}

            <div className="form-group">

              <label htmlFor="joiningDate">
                Joining Date
              </label>

              <div className="input-wrapper">

                <CalendarDays size={18} />

                <input
                  id="joiningDate"
                  type="date"
                  name="joiningDate"
                  value={formData.joiningDate}
                  onChange={handleChange}
                />

              </div>

            </div>


            {/* =================================================
                SUBMIT
            ================================================= */}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >

              {loading ? (

                "Creating account..."

              ) : (

                <>

                  Create account

                  <ArrowRight size={18} />

                </>

              )}

            </button>


          </form>


          {/* =================================================
              LOGIN LINK
          ================================================= */}

          <div className="register-section">

            <span>
              Already have an account?
            </span>

            <Link to="/">
              Sign in
            </Link>

          </div>


        </div>

      </section>

    </div>
  );
}

export default Register;