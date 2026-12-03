import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import gsap from "gsap";
import "../styles/AdminPage.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const CATEGORIES = ["Grocery", "Electronics", "Clothes"];
const STATUS_OPTIONS = ["Confirmed", "Out for Delivery", "Delivered"];

const AdminPage = ({ products = [], onAddProduct }) => {
  const navigate = useNavigate();
  const pageRef = useRef(null);

  const [activeTab, setActiveTab] = useState("purchases");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [toast, setToast] = useState(null);

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [customProducts, setCustomProducts] = useState([]);
  const [submittingItem, setSubmittingItem] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    category: "Grocery",
    price: "",
    oldPrice: "",
    unit: "500 g",
    rating: "4.6",
    image: "",
  });

  const getAuthConfig = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const getBuyerDetails = (order) => {
    const populatedUser =
      order && typeof order.user === "object" && order.user !== null
        ? order.user
        : null;

    const name =
      order?.customerName ||
      populatedUser?.fullName ||
      populatedUser?.name ||
      "Customer";

    const email =
      order?.customerEmail ||
      populatedUser?.email ||
      "Email not available";

    return { name, email };
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchAdminOrders = async () => {
      setLoadingOrders(true);
      try {
        const { data } = await axios.get(
          `${API_BASE_URL}/api/orders`,
          getAuthConfig()
        );
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.orders)
          ? data.orders
          : [];
        setOrders(list);
      } catch (err) {
        if (err.response?.status === 401) {
          navigate("/login");
          return;
        }
        setToast({
          type: "error",
          text:
            err.response?.data?.message ||
            "Backend se orders load nahi ho paaye.",
        });
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchAdminOrders();
  }, [navigate]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".admin-anim",
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          ease: "power3.out",
          stagger: 0.07,
          clearProps: "transform,opacity",
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, [activeTab]);

  const allProductsCount = products.length + customProducts.length;

  const stats = useMemo(() => {
    const totalRevenue = orders.reduce(
      (sum, ord) => sum + (Number(ord.totalAmount) || 0),
      0
    );
    const activeDeliveries = orders.filter(
      (ord) => ord.status !== "Delivered"
    ).length;

    return {
      totalOrders: orders.length,
      totalRevenue,
      activeDeliveries,
      totalProducts: allProductsCount,
    };
  }, [orders, allProductsCount]);

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return orders.filter((ord) => {
      const orderId = String(ord._id || ord.id || "");
      const { name, email } = getBuyerDetails(ord);
      const matchesStatus =
        statusFilter === "All" || ord.status === statusFilter;
      const matchesQuery =
        !q ||
        orderId.toLowerCase().includes(q) ||
        name.toLowerCase().includes(q) ||
        email.toLowerCase().includes(q) ||
        (ord.items || []).some((it) =>
          (it.name || "").toLowerCase().includes(q)
        );
      return matchesStatus && matchesQuery;
    });
  }, [orders, statusFilter, searchTerm]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      const { data } = await axios.patch(
        `${API_BASE_URL}/api/orders/${orderId}/status`,
        { status: nextStatus },
        getAuthConfig()
      );
      const savedOrder = data.order || data;
      setOrders((prev) =>
        prev.map((ord) =>
          (ord._id || ord.id) === orderId
            ? { ...ord, status: savedOrder?.status || nextStatus }
            : ord
        )
      );
      setToast({
        type: "success",
        text: `Order status "${nextStatus}" database mein update ho gaya.`,
      });
    } catch (err) {
      setToast({
        type: "error",
        text: err.response?.data?.message || "Status update fail hua.",
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddItemSubmit = async (e) => {
    e.preventDefault();

    const cleanName = formData.name.trim();
    const numericPrice = Number(formData.price);
    const numericOldPrice = formData.oldPrice ? Number(formData.oldPrice) : null;
    const numericRating = formData.rating ? Number(formData.rating) : 4.5;

    if (!cleanName || Number.isNaN(numericPrice) || numericPrice <= 0) {
      setToast({
        type: "error",
        text: "Valid product name aur price enter karo.",
      });
      return;
    }

    const payload = {
      name: cleanName,
      category: formData.category,
      price: numericPrice,
      oldPrice:
        numericOldPrice && numericOldPrice > numericPrice
          ? numericOldPrice
          : undefined,
      unit: formData.unit.trim() || "1 pc",
      rating: Number.isNaN(numericRating) ? 4.5 : numericRating,
      image:
        formData.image.trim() ||
        "https://cdn-icons-png.flaticon.com/512/3081/3081559.png",
    };

    setSubmittingItem(true);
    try {
      const { data } = await axios.post(
        `${API_BASE_URL}/api/products`,
        payload,
        getAuthConfig()
      );
      const createdProduct = data.product || data;
      const normalized = {
        ...payload,
        ...createdProduct,
        _id: createdProduct?._id || createdProduct?.id || `prod-${Date.now()}`,
      };

      setCustomProducts((prev) => [normalized, ...prev]);
      if (typeof onAddProduct === "function") {
        onAddProduct(normalized);
      }

      setFormData({
        name: "",
        category: formData.category,
        price: "",
        oldPrice: "",
        unit: "500 g",
        rating: "4.6",
        image: "",
      });

      setToast({
        type: "success",
        text: `"${normalized.name}" backend database mein add ho gaya!`,
      });
    } catch (err) {
      setToast({
        type: "error",
        text: err.response?.data?.message || "Item add karne mein error aayi.",
      });
    } finally {
      setSubmittingItem(false);
    }
  };

  const previewDiscount =
    formData.oldPrice &&
    formData.price &&
    Number(formData.oldPrice) > Number(formData.price)
      ? Math.round(
          ((Number(formData.oldPrice) - Number(formData.price)) /
            Number(formData.oldPrice)) *
            100
        )
      : 0;

  return (
    <main ref={pageRef} className="admin-page">
      <div className="admin-shell">
        <header className="admin-header admin-anim">
          <div>
            <div className="admin-brand-row">
              <Link to="/" className="admin-brand">
                GreenKart<span>.</span>
              </Link>
              <span className="admin-pill">ADMIN CONSOLE</span>
            </div>
            <h1 className="admin-title">Store &amp; Purchasing Command</h1>
            <p className="admin-subtitle">
              Customer purchases track karo aur naye quick-commerce items live add
              karo.
            </p>
          </div>

          <div className="admin-header-actions">
            <button
              type="button"
              className="admin-ghost-btn"
              onClick={() => navigate("/")}
            >
              View Storefront
            </button>
            <button
              type="button"
              className="admin-primary-btn"
              onClick={() => setActiveTab("add-item")}
            >
              + Add New Item
            </button>
          </div>
        </header>

        {toast && (
          <div
            className={`admin-toast ${
              toast.type === "error" ? "is-error" : "is-success"
            }`}
            role="status"
          >
            <span>{toast.text}</span>
            <button
              type="button"
              className="admin-toast-close"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        )}

        <section className="admin-stats admin-anim" aria-label="Store metrics">
          <article className="stat-card">
            <span className="stat-label">Total Purchases</span>
            <strong className="stat-value">{stats.totalOrders}</strong>
            <span className="stat-meta">Database orders</span>
          </article>

          <article className="stat-card">
            <span className="stat-label">Total Revenue</span>
            <strong className="stat-value">
              ₹{stats.totalRevenue.toLocaleString("en-IN")}
            </strong>
            <span className="stat-meta">Gross order value</span>
          </article>

          <article className="stat-card">
            <span className="stat-label">Active Express Orders</span>
            <strong className="stat-value">{stats.activeDeliveries}</strong>
            <span className="stat-meta">10–15 min dispatch queue</span>
          </article>

          <article className="stat-card">
            <span className="stat-label">Catalog Items</span>
            <strong className="stat-value">{stats.totalProducts}</strong>
            <span className="stat-meta">
              {customProducts.length} added this session
            </span>
          </article>
        </section>

        <div className="admin-tabs admin-anim" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "purchases"}
            className={`admin-tab ${activeTab === "purchases" ? "is-active" : ""}`}
            onClick={() => setActiveTab("purchases")}
          >
            Customer Purchases ({orders.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "add-item"}
            className={`admin-tab ${activeTab === "add-item" ? "is-active" : ""}`}
            onClick={() => setActiveTab("add-item")}
          >
            Add Item ({allProductsCount})
          </button>
        </div>

        {activeTab === "purchases" && (
          <section
            className="admin-panel admin-anim"
            aria-label="Customer purchases"
          >
            <div className="panel-toolbar">
              <div className="search-field">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search order ID, customer name, email, or item..."
                  aria-label="Search purchases"
                />
              </div>

              <div className="filter-pills">
                {["All", ...STATUS_OPTIONS].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-pill ${
                      statusFilter === st ? "is-active" : ""
                    }`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {loadingOrders ? (
              <div className="empty-box">Loading orders from server...</div>
            ) : filteredOrders.length === 0 ? (
              <div className="empty-box">
                Koi matching purchase record nahi mila.
              </div>
            ) : (
              <div className="orders-list">
                {filteredOrders.map((order) => {
                  const orderId = order._id || order.id;
                  const { name, email } = getBuyerDetails(order);
                  const createdLabel = order.createdAt
                    ? new Date(order.createdAt).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : order.purchasedAt || "";

                  return (
                    <article key={orderId} className="order-card">
                      <div className="order-top">
                        <div>
                          <div className="order-id-row">
                            <span className="order-id">
                              #{String(orderId).slice(-6).toUpperCase()}
                            </span>
                            <span className="order-eta">
                              ⚡ {order.eta || "10 MINS"}
                            </span>
                            {createdLabel && (
                              <span className="order-time">{createdLabel}</span>
                            )}
                          </div>
                          <h3 className="buyer-name">{name}</h3>
                          <p className="buyer-email">{email}</p>
                        </div>

                        <div className="order-right-meta">
                          <span className="order-total">
                            ₹
                            {Number(order.totalAmount || 0).toLocaleString(
                              "en-IN"
                            )}
                          </span>
                          <select
                            aria-label={`Order status for ${orderId}`}
                            className={`status-select status-${String(
                              order.status || "Confirmed"
                            )
                              .toLowerCase()
                              .replace(/\s+/g, "-")}`}
                            value={order.status || "Confirmed"}
                            onChange={(e) =>
                              handleStatusChange(orderId, e.target.value)
                            }
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="order-items-strip">
                        {(order.items || []).map((item, idx) => (
                          <span
                            key={`${orderId}-${idx}`}
                            className="order-chip"
                          >
                            {item.name} <strong>×{item.qty}</strong> · ₹
                            {Number(item.price || 0) * Number(item.qty || 1)}
                          </span>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {activeTab === "add-item" && (
          <section className="admin-panel admin-anim" aria-label="Add new product">
            <div className="add-item-grid">
              <form className="item-form" onSubmit={handleAddItemSubmit}>
                <h2 className="panel-heading">Add New Store Item</h2>
                <p className="panel-sub">
                  Details bharo aur item database mein save karo.
                </p>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="itemName">Product Name *</label>
                    <input
                      id="itemName"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g. Organic Alphonso Mango Box"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="itemCategory">Category *</label>
                    <select
                      id="itemCategory"
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row three-col">
                  <div className="form-group">
                    <label htmlFor="itemPrice">Selling Price (₹) *</label>
                    <input
                      id="itemPrice"
                      name="price"
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={formData.price}
                      onChange={handleInputChange}
                      placeholder="199"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="itemOldPrice">MRP / Old Price (₹)</label>
                    <input
                      id="itemOldPrice"
                      name="oldPrice"
                      type="number"
                      min="1"
                      step="1"
                      value={formData.oldPrice}
                      onChange={handleInputChange}
                      placeholder="249"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="itemUnit">Pack / Unit</label>
                    <input
                      id="itemUnit"
                      name="unit"
                      type="text"
                      value={formData.unit}
                      onChange={handleInputChange}
                      placeholder="500 g / 1 pc"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="itemRating">Rating (1–5)</label>
                    <input
                      id="itemRating"
                      name="rating"
                      type="number"
                      min="1"
                      max="5"
                      step="0.1"
                      value={formData.rating}
                      onChange={handleInputChange}
                      placeholder="4.7"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="itemImage">Image URL</label>
                    <input
                      id="itemImage"
                      name="image"
                      type="url"
                      value={formData.image}
                      onChange={handleInputChange}
                      placeholder="https://example.com/product.png"
                    />
                  </div>
                </div>

                <div className="form-submit-row">
                  <button
                    type="submit"
                    className="admin-primary-btn"
                    disabled={submittingItem}
                  >
                    {submittingItem ? "Saving..." : "Add Item to Store"}
                  </button>
                </div>
              </form>

              <aside className="preview-column" aria-label="Live card preview">
                <span className="preview-label">LIVE STOREFRONT PREVIEW</span>
                <div className="preview-card">
                  <div className="preview-img-box">
                    <img
                      src={
                        formData.image.trim() ||
                        "https://cdn-icons-png.flaticon.com/512/3081/3081559.png"
                      }
                      alt={formData.name || "Product preview"}
                    />
                    {previewDiscount > 0 && (
                      <span className="preview-badge">
                        {previewDiscount}% OFF
                      </span>
                    )}
                  </div>

                  <div className="preview-meta-top">
                    <span className="preview-eta">⚡ 10 MINS</span>
                    <span className="preview-rating">
                      ★ {formData.rating || "4.6"}
                    </span>
                  </div>

                  <h3 className="preview-title">
                    {formData.name.trim() || "Sample Quick-Commerce Item"}
                  </h3>
                  <span className="preview-unit">
                    {formData.unit.trim() || "500 g"} · {formData.category}
                  </span>

                  <div className="preview-price-row">
                    <div>
                      <strong className="preview-price">
                        ₹{formData.price || "199"}
                      </strong>
                      {previewDiscount > 0 && (
                        <span className="preview-old">₹{formData.oldPrice}</span>
                      )}
                    </div>
                    <span className="preview-add-chip">ADD</span>
                  </div>
                </div>

                {customProducts.length > 0 && (
                  <div className="recent-added-box">
                    <h4>Recently Added Items ({customProducts.length})</h4>
                    <ul>
                      {customProducts.slice(0, 4).map((item) => (
                        <li key={item._id}>
                          <span>{item.name}</span>
                          <strong>₹{item.price}</strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </aside>
            </div>
          </section>
        )}
      </div>
    </main>
  );
};

export default AdminPage;