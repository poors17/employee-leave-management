import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Lock,
  ArrowRight,
  Check
} from "lucide-react";

import API from "../services/api";

function Login() {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // =====================================================
  // HANDLE INPUT
  // =====================================================

  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

    setError("");
  };


  // =====================================================
  // LOGIN
  // =====================================================

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      !formData.username ||
      !formData.password
    ) {

      setError(
        "Please enter your username and password."
      );

      return;
    }

    try {

      setLoading(true);
      setError("");

      // -----------------------------------------------
      // API LOGIN
      // -----------------------------------------------

      const response = await API.post(
        "/auth/login",
        formData
      );

      console.log(
        "Login response:",
        response.data
      );

      // -----------------------------------------------
      // SAVE TOKEN
      // -----------------------------------------------

      localStorage.setItem(
        "token",
        response.data.token
      );

      // -----------------------------------------------
      // SAVE USER
      // -----------------------------------------------

      const user = response.data.user;

      localStorage.setItem(
        "user",
        JSON.stringify(user)
      );

      // -----------------------------------------------
      // ROLE
      // -----------------------------------------------

      const role =
        user.role?.toUpperCase();

      console.log(
        "Logged in role:",
        role
      );


      // =================================================
      // ROLE BASED REDIRECT
      // =================================================

      switch (role) {

        // ---------------------------------------------
        // ADMIN
        // ---------------------------------------------

        case "ADMIN":

          navigate(
            "/admin-dashboard",
            { replace: true }
          );

          break;


        // ---------------------------------------------
        // HR
        // ---------------------------------------------

        case "HR":

          navigate(
            "/hr-dashboard",
            { replace: true }
          );

          break;


        // ---------------------------------------------
        // MANAGER
        // ---------------------------------------------

        case "MANAGER":

          navigate(
            "/manager-dashboard",
            { replace: true }
          );

          break;


        // ---------------------------------------------
        // EMPLOYEE
        // ---------------------------------------------

        case "EMPLOYEE":

          navigate(
            "/dashboard",
            { replace: true }
          );

          break;


        // ---------------------------------------------
        // UNKNOWN ROLE
        // ---------------------------------------------

        default:

          setError(
            "Invalid user role. Please contact administrator."
          );

          localStorage.removeItem("token");
          localStorage.removeItem("user");

          break;
      }

    } catch (error) {

      console.error(
        "Login error:",
        error
      );

      setError(
        error.response?.data?.message ||
        "Login failed. Please check your credentials."
      );

    } finally {

      setLoading(false);
    }
  };


  // =====================================================
  // UI
  // =====================================================

  return (

    <div className="auth-page">

      {/* =================================================
          LEFT BRANDING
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

          <span>
            ELMS
          </span>

        </div>


        <div className="hero-content">

          <div className="hero-badge">

            EMPLOYEE MANAGEMENT PLATFORM

          </div>


          <h1>

            Employee Leave

            <span>
              Management System
            </span>

          </h1>


          <p className="hero-description">

            Manage employee attendance,
            leave requests, approvals and
            balances in one simple platform.

          </p>


          <div className="feature-list">


            {/* FEATURE 1 */}

            <div className="feature">

              <div className="feature-icon">

                <Check size={18} />

              </div>

              <div>

                <strong>
                  Easy Leave Management
                </strong>

                <small>
                  Apply and track leave requests easily.
                </small>

              </div>

            </div>


            {/* FEATURE 2 */}

            <div className="feature">

              <div className="feature-icon">

                <Check size={18} />

              </div>

              <div>

                <strong>
                  Manager Approvals
                </strong>

                <small>
                  Review and approve employee requests.
                </small>

              </div>

            </div>


            {/* FEATURE 3 */}

            <div className="feature">

              <div className="feature-icon">

                <Check size={18} />

              </div>

              <div>

                <strong>
                  Smart Dashboard
                </strong>

                <small>
                  View attendance, leaves and reports.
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
          RIGHT LOGIN
      ================================================= */}

      <section className="auth-right">

        <div className="login-card">


          <div className="login-header">

            <h2>
              Welcome back
            </h2>

            <p>
              Sign in to access your workspace.
            </p>

          </div>


          {/* ERROR */}

          {error && (

            <div className="error-message">

              {error}

            </div>

          )}


          <form
            onSubmit={handleSubmit}
          >


            {/* USERNAME */}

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
                  placeholder="Enter your username"
                  value={formData.username}
                  onChange={handleChange}
                  autoComplete="username"
                />

              </div>

            </div>


            {/* PASSWORD */}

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
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                />

              </div>

            </div>


            {/* LOGIN BUTTON */}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >

              {loading ? (

                "Signing in..."

              ) : (

                <>

                  Sign in

                  <ArrowRight size={18} />

                </>

              )}

            </button>


          </form>


          {/* REGISTER */}

          <div className="register-section">

            <span>
              Don't have an account?
            </span>

            <Link to="/register">
              Create account
            </Link>

          </div>


        </div>

      </section>

    </div>
  );
}

export default Login;