import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import axios from "axios";
import { openCart, resetCartSession } from "../redux/slices/cartSlice";
import "../styles/ProfilePage.css";

const API_BASE_URL = "https://greenkart-0vx4.onrender.com";
const AUTH_API_URL = `${API_BASE_URL}/api/auth`;

const isHtmlString = (val) =>
  typeof val === "string" && /^\s*<!doctype html|<html/i.test(val);

const ProfilePage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [fullNameInput, setFullNameInput] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    dispatch(resetCartSession());
    navigate("/");
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const authHeaders = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    const fetchProfile = async () => {
      setLoading(true);
      setError("");

      try {
        const { data } = await axios.get(`${AUTH_API_URL}/me`, authHeaders);
        if (isHtmlString(data)) {
          throw new Error("Profile API returned HTML instead of JSON.");
        }
        const currentUser = data.user || data;
        setUser(currentUser);
        setFullNameInput(currentUser?.fullName || "");
        localStorage.setItem("user", JSON.stringify(currentUser));
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          dispatch(resetCartSession());
          navigate("/login");
          return;
        }
        setError(
          err.response?.data?.message ||
            err.message ||
            "Profile Cant be Shown."
        );
      } finally {
        setLoading(false);
      }
    };

    const fetchMyOrders = async () => {
      setOrdersLoading(true);
      setOrdersError("");

      try {
        const { data } = await axios.get(`${API_BASE_URL}/api/orders/my`, authHeaders);
        if (isHtmlString(data)) {
          throw new Error("Orders API returned HTML instead of JSON.");
        }

        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.orders)
          ? data.orders
          : Array.isArray(data?.data)
          ? data.data
          : [];

        setOrders(list);
      } catch (err) {
        console.error(
          "MY ORDERS ERROR:",
          err.response?.status,
          err.response?.data || err.message
        );
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          dispatch(resetCartSession());
          navigate("/login");
          return;
        }
        setOrdersError(
          err.response?.data?.message ||
            err.message ||
            "Orders Doesnt Load."
        );
      } finally {
        setOrdersLoading(false);
      }
    };

    fetchProfile();
    fetchMyOrders();
  }, [navigate, dispatch]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError("");
    setStatusMessage("");

    const trimmedName = fullNameInput.trim();
    if (!trimmedName) {
      setError("Full name khali nahi ho sakta.");
      return;
    }

    const token = localStorage.getItem("token");

    try {
      const updatedUser = { ...user, fullName: trimmedName };
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setIsEditing(false);
      setStatusMessage("Profile details update ho gayi hain.");
      void token;
    } catch (err) {
      setError(err.response?.data?.message || "Update mein problem aayi.");
    }
  };

  const getInitials = (name = "") => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "GK";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusBadgeStyle = (status = "Confirmed") => {
    switch (status) {
      case "Delivered":
        return {
          backgroundColor: "#dcfce7",
          color: "#166534",
          borderColor: "#86efac",
        };
      case "Out for Delivery":
        return {
          backgroundColor: "#fef9c3",
          color: "#854d0e",
          borderColor: "#fde047",
        };
      default:
        return {
          backgroundColor: "#dbeafe",
          color: "#1e40af",
          borderColor: "#93c5fd",
        };
    }
  };

  if (loading && !user) {
    return (
      <main className="profile-page">
        <div className="profile-shell">
          <div className="profile-card skeleton-card">Loading profile...</div>
        </div>
      </main>
    );
  }

  return (
    <main className="profile-page">
      <div className="profile-shell">
        <header className="profile-topbar">
          <Link to="/" className="profile-brand">
            GreenKart<span>.</span>
          </Link>

          <div className="profile-topbar-actions">
            {user?.role === "admin" && (
              <Link to="/admin" className="btn-secondary">
                Admin Panel
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="btn-outline-danger"
            >
              Logout
            </button>
          </div>
        </header>

        {error && <div className="profile-alert error">{error}</div>}
        {statusMessage && (
          <div className="profile-alert success">{statusMessage}</div>
        )}

        <section className="profile-card">
          <div className="profile-hero">
            <div className="profile-avatar" aria-hidden="true">
              {getInitials(user?.fullName)}
            </div>

            <div className="profile-identity">
              <div className="name-row">
                <h1>{user?.fullName || "User"}</h1>
                <span
                  className={`role-badge ${
                    user?.role === "admin" ? "role-admin" : "role-user"
                  }`}
                >
                  {user?.role || "user"}
                </span>
              </div>
              <p className="profile-email">{user?.email}</p>
            </div>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setStatusMessage("");
                setError("");
                setFullNameInput(user?.fullName || "");
                setIsEditing((prev) => !prev);
              }}
            >
              {isEditing ? "Cancel" : "Edit Profile"}
            </button>
          </div>

          <hr className="profile-divider" />

          {isEditing ? (
            <form onSubmit={handleSaveProfile} className="profile-edit-form">
              <div className="form-field">
                <label htmlFor="profileFullName">Full Name</label>
                <input
                  id="profileFullName"
                  type="text"
                  value={fullNameInput}
                  onChange={(e) => setFullNameInput(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-details-grid">
              <div className="detail-item">
                <span className="detail-label">Full Name</span>
                <span className="detail-value">{user?.fullName || "—"}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Email Address</span>
                <span className="detail-value">{user?.email || "—"}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Account Role</span>
                <span className="detail-value">{user?.role || "user"}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Member Since</span>
                <span className="detail-value">
                  {formatDate(user?.createdAt)}
                </span>
              </div>
            </div>
          )}
        </section>

        <section className="profile-card" style={{ marginTop: "20px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
              marginBottom: "14px",
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800 }}>
                My Orders &amp; Status
              </h2>
              <p style={{ margin: "2px 0 0", fontSize: "0.85rem", color: "#64748b" }}>
                Admin jo status update karega, wo yahan dikhega.
              </p>
            </div>
            <span
              style={{
                fontSize: "0.8rem",
                fontWeight: 700,
                color: "#0c831f",
                backgroundColor: "#f0fdf4",
                padding: "4px 10px",
                borderRadius: "999px",
              }}
            >
              {orders.length} {orders.length === 1 ? "Order" : "Orders"}
            </span>
          </div>

          {ordersLoading ? (
            <p style={{ color: "#64748b", margin: 0 }}>Loading your orders...</p>
          ) : ordersError ? (
            <div className="profile-alert error">{ordersError}</div>
          ) : orders.length === 0 ? (
            <p style={{ color: "#64748b", margin: 0 }}>
              No orders is PLaced.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {orders.map((ord) => {
                const orderId = ord._id || ord.id;
                const currentStatus = ord.status || "Confirmed";
                const badgeStyle = getStatusBadgeStyle(currentStatus);

                return (
                  <article
                    key={orderId}
                    style={{
                      border: "1px solid #e5e7eb",
                      borderRadius: "12px",
                      padding: "14px",
                      backgroundColor: "#fafafa",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "10px",
                        flexWrap: "wrap",
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: "0.9rem" }}>
                          Order #{String(orderId).slice(-6).toUpperCase()}
                        </strong>
                        <span
                          style={{
                            marginLeft: "10px",
                            fontSize: "0.78rem",
                            color: "#64748b",
                          }}
                        >
                          {formatDate(ord.createdAt)} · ⚡ {ord.eta || "10 MINS"}
                        </span>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <strong style={{ fontSize: "0.95rem" }}>
                          ₹{Number(ord.totalAmount || 0).toLocaleString("en-IN")}
                        </strong>
                        <span
                          style={{
                            ...badgeStyle,
                            border: `1px solid ${badgeStyle.borderColor}`,
                            fontSize: "0.75rem",
                            fontWeight: 800,
                            padding: "3px 10px",
                            borderRadius: "999px",
                          }}
                        >
                          {currentStatus}
                        </span>
                      </div>
                    </div>

                    {Array.isArray(ord.items) && ord.items.length > 0 && (
                      <div
                        style={{
                          marginTop: "10px",
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "6px",
                        }}
                      >
                        {ord.items.map((it, i) => (
                          <span
                            key={`${orderId}-item-${i}`}
                            style={{
                              fontSize: "0.78rem",
                              backgroundColor: "#ffffff",
                              border: "1px solid #e5e7eb",
                              padding: "4px 9px",
                              borderRadius: "8px",
                              color: "#334155",
                            }}
                          >
                            {it.name} ×{it.qty} (₹{Number(it.price || 0) * Number(it.qty || 1)})
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="profile-shortcuts">
          <Link to="/" className="shortcut-card">
            <strong>Continue Shopping</strong>
            <span>Explore products &amp; daily essentials</span>
          </Link>

          <button
            type="button"
            className="shortcut-card"
            onClick={() => dispatch(openCart())}
            style={{ textAlign: "left", cursor: "pointer", background: "inherit" }}
          >
            <strong>My Cart</strong>
            <span>Review items ready for checkout</span>
          </button>

          <Link to="/checkout" className="shortcut-card">
            <strong>Checkout</strong>
            <span>Complete your order</span>
          </Link>
        </section>
      </div>
    </main>
  );
};

export default ProfilePage;