import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { Search, User, ShoppingCart, Menu, X } from "lucide-react";
import { openCart } from "../redux/slices/cartSlice";
import "../styles/Navbar.css";

const API_BASE_URL = "https://greenkart-0vx4.onrender.com";

const Navbar = ({
  searchQuery = "",
  setSearchQuery = () => {},
  onSelectCategory = () => {},
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profilePopupOpen, setProfilePopupOpen] = useState(false);
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const popupRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const totalItems = useSelector((state) =>
    (state.cart?.items || []).reduce(
      (sum, item) => sum + (Number(item.quantity) || 1),
      0
    )
  );

  const navLinks = [
    { name: "Home", to: "/", category: "All" },
    { name: "Grocery", to: "/grocery", category: "Grocery" },
    { name: "Electronics", to: "/electronics", category: "Electronics" },
    { name: "Clothes", to: "/clothes", category: "Clothes" },
  ];

  // Route badalne par localStorage se user sync karo aur popup band karo
  useEffect(() => {
    setProfilePopupOpen(false);
    setMenuOpen(false);

    const token = localStorage.getItem("token");
    if (!token) {
      setUser(null);
      return;
    }

    try {
      const saved = localStorage.getItem("user");
      if (saved) {
        setUser(JSON.parse(saved));
      }
    } catch {
      // ignore parse error
    }

    axios
      .get(`${API_BASE_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(({ data }) => {
        const freshUser = data.user || data.data || data;
        if (freshUser && (freshUser.email || freshUser.fullName || freshUser._id)) {
          setUser(freshUser);
          localStorage.setItem("user", JSON.stringify(freshUser));
        }
      })
      .catch((err) => {
        // Sirf tab logout/clear karo jab server explicitly 401 bole
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setUser(null);
        }
      });
  }, [location.pathname]);

  // Popup ke bahar click karne par band karo
  useEffect(() => {
    if (!profilePopupOpen) return;

    const handleOutsideClick = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        setProfilePopupOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [profilePopupOpen]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setProfilePopupOpen(false);
    setMenuOpen(false);
    navigate("/login");
  };

  const handleNavClick = (link, e) => {
    e.preventDefault();
    setMenuOpen(false);
    onSelectCategory(link.category);
    if (location.pathname !== "/") {
      navigate("/");
    }
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);

    const isProductRoute =
      location.pathname === "/" ||
      location.pathname === "/grocery" ||
      location.pathname === "/electronics" ||
      location.pathname === "/clothes";

    if (!isProductRoute && value.trim() !== "") {
      navigate("/");
    }
  };

  const handleClearSearch = () => {
    setSearchQuery("");
  };

  const handleOpenCart = () => {
    setMenuOpen(false);
    setProfilePopupOpen(false);
    dispatch(openCart());
  };

  const displayName = user?.fullName || user?.name || user?.email || "User";

  return (
    <header className="navbar">
      <div className="navbar-container">
        {/* Brand Logo */}
        <Link
          to="/"
          className="brand-logo"
          onClick={(e) => handleNavClick({ name: "Home", to: "/", category: "All" }, e)}
        >
          GreenKart<span>.</span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="nav-links" aria-label="Primary Navigation">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.to}
              className="nav-link"
              onClick={(e) => handleNavClick(link, e)}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Right Action Controls */}
        <div className="nav-actions">
          {/* Search Bar (Desktop) */}
          <div className="search-box">
            <Search className="icon-svg" strokeWidth={2} aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search electronics, clothes, grocery..."
              aria-label="Search products"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "0 4px",
                  fontSize: "14px",
                }}
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Account / Logged-in User + Profile Popup */}
          {user ? (
            <div ref={popupRef} style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setProfilePopupOpen((prev) => !prev)}
                aria-expanded={profilePopupOpen}
                aria-label="Open Profile Popup"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "7px",
                  padding: "6px 11px",
                  borderRadius: "999px",
                  border: "1px solid #bbf7d0",
                  backgroundColor: "#f0fdf4",
                  color: "#15803d",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <span
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    backgroundColor: "#16a34a",
                    display: "inline-block",
                  }}
                />
                <span>{displayName}</span>
              </button>

              {profilePopupOpen && (
                <div
                  role="dialog"
                  aria-label="Profile Quick Popup"
                  style={{
                    position: "absolute",
                    top: "calc(100% + 8px)",
                    right: 0,
                    width: "240px",
                    backgroundColor: "#ffffff",
                    border: "1px solid #e5e7eb",
                    borderRadius: "12px",
                    boxShadow: "0 12px 28px rgba(15, 23, 42, 0.14)",
                    padding: "14px",
                    zIndex: 1000,
                  }}
                >
                  <div
                    style={{
                      paddingBottom: "10px",
                      marginBottom: "10px",
                      borderBottom: "1px solid #f1f5f9",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "11px",
                        fontWeight: 700,
                        color: "#16a34a",
                        textTransform: "uppercase",
                        marginBottom: "2px",
                      }}
                    >
                      ● Logged In
                    </div>
                    <div
                      style={{
                        fontSize: "14px",
                        fontWeight: 700,
                        color: "#111827",
                      }}
                    >
                      {displayName}
                    </div>
                    {user.email && (
                      <div
                        style={{
                          fontSize: "12px",
                          color: "#6b7280",
                          marginTop: "2px",
                          wordBreak: "break-all",
                        }}
                      >
                        {user.email}
                      </div>
                    )}
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <Link
                      to="/profile"
                      onClick={() => setProfilePopupOpen(false)}
                      style={{
                        display: "block",
                        textAlign: "center",
                        padding: "8px 10px",
                        borderRadius: "8px",
                        backgroundColor: "#0c831f",
                        color: "#ffffff",
                        fontSize: "13px",
                        fontWeight: 600,
                        textDecoration: "none",
                      }}
                    >
                      Open Profile Page
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "8px",
                        border: "1px solid #fecaca",
                        backgroundColor: "#fef2f2",
                        color: "#b91c1c",
                        fontSize: "13px",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="icon-btn" aria-label="Account">
              <User className="icon-svg" strokeWidth={2} aria-hidden="true" />
            </Link>
          )}

          {/* Cart Button */}
          <button
            type="button"
            onClick={handleOpenCart}
            className="cart-btn"
            aria-label="Shopping Cart"
          >
            <ShoppingCart className="icon-svg" strokeWidth={2} aria-hidden="true" />
            <span className="cart-text">Cart</span>
            <span className="cart-badge">{totalItems}</span>
          </button>

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <X className="icon-svg" strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <Menu className="icon-svg" strokeWidth={2.2} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="mobile-drawer">
          <div className="mobile-search">
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search electronics, clothes, grocery..."
              aria-label="Mobile search products"
            />
          </div>
          <nav className="mobile-nav-links">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.to}
                className="mobile-nav-link"
                onClick={(e) => handleNavClick(link, e)}
              >
                {link.name}
              </Link>
            ))}
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="mobile-nav-link"
                  onClick={() => setMenuOpen(false)}
                >
                  Profile ({displayName})
                </Link>
                <button
                  type="button"
                  className="mobile-nav-link"
                  onClick={handleLogout}
                  style={{ textAlign: "left", background: "none", border: "none" }}
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="mobile-nav-link"
                onClick={() => setMenuOpen(false)}
              >
                Login
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;