import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/AuthPage.css";

const API_BASE_URL = "https://greenkart-0vx4.onrender.com";

const AuthPage = () => {
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleModeSwitch = (loginMode) => {
    setIsLogin(loginMode);
    setError("");
    setStatusMessage("");
    setFormData({
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const redirectByRole = (role) => {
    if (role === "admin") {
      navigate("/admin");
    } else {
      navigate("/profile");
    }
  };

  const postWithRouteFallback = async (paths, payload) => {
    let lastError;
    for (const path of paths) {
      try {
        return await axios.post(`${API_BASE_URL}${path}`, payload);
      } catch (err) {
        lastError = err;
        if (err?.response?.status !== 404) {
          throw err;
        }
      }
    }
    throw lastError;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setStatusMessage("");

    if (!isLogin && formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const payload = isLogin
        ? {
            email: formData.email.trim(),
            password: formData.password,
          }
        : {
            fullName: formData.fullName.trim(),
            email: formData.email.trim(),
            password: formData.password,
          };

      const candidatePaths = isLogin
        ? ["/login", "/api/login", "/api/auth/login", "/api/users/login"]
        : ["/register", "/api/register", "/api/auth/register", "/api/users/register"];

      const { data } = await postWithRouteFallback(candidatePaths, payload);

      const token = data.token || data.accessToken || data.data?.token;
      let user = data.user || data.data?.user || null;

      if (token) {
        localStorage.setItem("token", token);
      }

      if (!user && token) {
        for (const mePath of ["/me", "/api/me", "/api/auth/me"]) {
          try {
            const { data: meData } = await axios.get(`${API_BASE_URL}${mePath}`, {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            });
            user = meData.user || meData;
            break;
          } catch (meErr) {
            if (meErr?.response?.status !== 404) break;
          }
        }
      }

      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      }

      setStatusMessage(
        isLogin
          ? `Welcome back, ${user?.fullName || formData.email}!`
          : `Account created for ${user?.fullName || formData.fullName}!`
      );

      setTimeout(() => {
        redirectByRole(user?.role);
      }, 500);
    } catch (err) {
      if (err.response) {
        setError(
          err.response.data?.message ||
            `Authentication failed (${err.response.status}). Please try again.`
        );
      } else {
        setError(
          "Server se connect nahi ho pa raha. Render wake-up ya CORS check karo."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <Link to="/" className="auth-logo">
            GreenKart<span>.</span>
          </Link>
          <h1 className="auth-title">
            {isLogin ? "Welcome back" : "Create your account"}
          </h1>
          <p className="auth-subtitle">
            {isLogin
              ? "Sign in to access your cart and saved items."
              : "Join GreenKart for electronics, clothes, and daily groceries."}
          </p>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={isLogin}
            className={`auth-tab ${isLogin ? "active" : ""}`}
            onClick={() => handleModeSwitch(true)}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isLogin}
            className={`auth-tab ${!isLogin ? "active" : ""}`}
            onClick={() => handleModeSwitch(false)}
          >
            Register
          </button>
        </div>

        {error && <div className="auth-alert error">{error}</div>}
        {statusMessage && <div className="auth-alert success">{statusMessage}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <div className="auth-group">
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
              />
            </div>
          )}

          <div className="auth-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="auth-group">
            <div className="label-row">
              <label htmlFor="password">Password</label>
              {isLogin && (
                <Link to="/forgot-password" className="forgot-link">
                  Forgot password?
                </Link>
              )}
            </div>

            <div className="password-wrapper">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                placeholder="Enter password"
                value={formData.password}
                onChange={handleChange}
              />
              <button
                type="button"
                className="eye-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {!isLogin && (
            <div className="auth-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                placeholder="Re-enter password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>
          )}

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading
              ? isLogin
                ? "Logging in..."
                : "Creating account..."
              : isLogin
              ? "Login"
              : "Create Account"}
          </button>
        </form>

        <p className="auth-footer-text">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            className="switch-text-btn"
            onClick={() => handleModeSwitch(!isLogin)}
          >
            {isLogin ? "Register" : "Login"}
          </button>
        </p>
      </div>
    </main>
  );
};

export default AuthPage;