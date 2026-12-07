import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { loadRazorpay } from "../utils/loadRazorpay";
import "../styles/CheckoutPage.css";

const API_BASE_URL = "https://greenkart-0vx4.onrender.com";

const CheckoutPage = ({ clearCartAction, onOrderPlaced }) => {
  const items = useSelector((state) => state.cart?.items || []);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
    paymentMethod: "COD", // "COD" | "RAZORPAY"
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const subtotal = items.reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * (Number(item.quantity) || 1),
    0
  );
  const deliveryFee = subtotal === 0 || subtotal >= 499 ? 0 : 40;
  const grandTotal = subtotal + deliveryFee;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg("");
  };

  const finalizeOrder = async (paymentDetails = {}) => {
    const token = localStorage.getItem("token");
    if (!token) {
      setIsProcessing(false);
      navigate("/login");
      return;
    }

    let savedUser = null;
    try {
      const rawUser = localStorage.getItem("user");
      savedUser = rawUser ? JSON.parse(rawUser) : null;
    } catch {
      savedUser = null;
    }

    const formattedItems = items.map((item) => ({
      productId: item._id || item.id,
      name: item.name,
      qty: Number(item.quantity) || 1,
      price: Number(item.price) || 0,
    }));

    const fullAddress = `${formData.address.trim()}, ${formData.city.trim()} - ${formData.pincode.trim()}`;
    const customerName = formData.fullName.trim();
    const customerEmail =
      savedUser?.email || formData.email || "customer@greenkart.app";

    const orderPayload = {
      customerName,
      customerEmail,
      phone: formData.phone.trim(),
      address: fullAddress,
      paymentMethod: formData.paymentMethod,
      paymentId:
        paymentDetails.paymentId ||
        (formData.paymentMethod === "COD" ? "COD-PENDING" : "PAID"),
      items: formattedItems,
      subtotal,
      deliveryFee,
      totalAmount: grandTotal,
      eta: "10 MINS",
      status: formData.paymentMethod === "COD" ? "Confirmed" : "Confirmed",
    };

    try {
      const { data } = await axios.post(
        `${API_BASE_URL}/api/orders`,
        orderPayload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const createdOrder = data.order || data;
      const orderRecord = {
        ...orderPayload,
        ...createdOrder,
        id:
          createdOrder?._id ||
          createdOrder?.id ||
          `GK-${Date.now().toString().slice(-6)}`,
        customer: customerName,
        total: Number(createdOrder?.totalAmount ?? grandTotal),
        createdAt: createdOrder?.createdAt
          ? new Date(createdOrder.createdAt).toLocaleString("en-IN")
          : new Date().toLocaleString("en-IN"),
      };

      if (onOrderPlaced) {
        onOrderPlaced(orderRecord);
      }

      if (clearCartAction) {
        dispatch(clearCartAction());
      }

      setConfirmedOrder(orderRecord);
      setIsProcessing(false);
    } catch (err) {
      if (err.response?.status === 401) {
        setIsProcessing(false);
        navigate("/login");
        return;
      }
      setIsProcessing(false);
      setErrorMsg(
        err.response?.data?.message ||
          "Order backend mein save nahi ho paaya. Server check karo."
      );
    }
  };

  const triggerRazorpay = async () => {
    const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID;
    const apiUrl = API_BASE_URL;

    if (!keyId) {
      setErrorMsg("Razorpay key is not set");
      setIsProcessing(false);
      return;
    }

    const isLoaded = await loadRazorpay();
    if (!isLoaded || !window.Razorpay) {
      setErrorMsg("Razorpay SDK load nahi ho paaya. Please try again.");
      setIsProcessing(false);
      return;
    }

    try {
      const orderRes = await fetch(`${apiUrl}/api/payment/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: grandTotal }),
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok || !orderData.success || !orderData.order?.id) {
        setErrorMsg(
          orderData.message || "Razorpay order create nahi ho paaya."
        );
        setIsProcessing(false);
        return;
      }

      const options = {
        key: keyId,
        amount: orderData.order.amount,
        currency: orderData.order.currency || "INR",
        name: "GreenKart.",
        description: "GreenKart Order Payment",
        order_id: orderData.order.id,
        prefill: {
          name: formData.fullName,
          contact: formData.phone,
        },
        theme: {
          color: "#16a34a",
        },
        handler: async function (response) {
          const verifyRes = await fetch(`${apiUrl}/api/payment/verify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderDetails: {
                customer: formData.fullName.trim(),
                phone: formData.phone.trim(),
                address: `${formData.address.trim()}, ${formData.city.trim()} - ${formData.pincode.trim()}`,
                items,
                subtotal,
                deliveryFee,
                total: grandTotal,
              },
            }),
          });
          const verifyData = await verifyRes.json();

          if (verifyRes.ok && verifyData.success) {
            finalizeOrder({
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
            });
          } else {
            setIsProcessing(false);
            setErrorMsg(
              verifyData.message || "Payment verification fail ho gaya."
            );
          }
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
            setErrorMsg(
              "Payment window closed please try again with cod."
            );
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", function (resp) {
        setIsProcessing(false);
        setErrorMsg(
          resp?.error?.description || "Payment fail ho gaya. Dobara koshish karo."
        );
      });
      rzp.open();
    } catch {
      setIsProcessing(false);
      setErrorMsg("Payment is not connected with server.");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (items.length === 0 || isProcessing) return;

    setIsProcessing(true);
    setErrorMsg("");

    if (formData.paymentMethod === "COD") {
      finalizeOrder();
    } else {
      triggerRazorpay();
    }
  };

  if (confirmedOrder) {
    return (
      <main className="checkout-state-card">
        <div className="checkout-success-icon">✓</div>
        <h2>Order Confirmed!</h2>
        <p>
          Thank you, <strong>{confirmedOrder.customer}</strong>. Your order has
          been received.
        </p>
        <div className="order-receipt-box">
          <p>
            <strong>Order ID:</strong> {confirmedOrder.id}
          </p>
          <p>
            <strong>Payment Method:</strong> {confirmedOrder.paymentMethod}
          </p>
          <p>
            <strong>Payment Ref:</strong> {confirmedOrder.paymentId}
          </p>
          <p>
            <strong>Total Amount:</strong> ₹{confirmedOrder.total}
          </p>
          <p>
            <strong>Deliver To:</strong> {confirmedOrder.address}
          </p>
        </div>
        <button
          type="button"
          className="checkout-primary-link"
          onClick={() => navigate("/")}
        >
          Continue Shopping
        </button>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="checkout-state-card">
        <h2>Your Cart is Empty</h2>
        <p>Add items to cart to checkout.</p>
        <Link to="/" className="checkout-primary-link">
          Go to Products
        </Link>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <header className="checkout-header">
        <h1>Checkout</h1>
        <p>Apna delivery address aur payment method select karo.</p>
      </header>

      <div className="checkout-layout">
        <form onSubmit={handleSubmit} className="checkout-form-card">
          <h2 className="checkout-section-title">Delivery Address</h2>

          <div className="checkout-field">
            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              className="checkout-input"
              type="text"
              name="fullName"
              placeholder="Full Name"
              required
              value={formData.fullName}
              onChange={handleChange}
            />
          </div>

          <div className="checkout-field">
            <label htmlFor="phone">Mobile Number</label>
            <input
              id="phone"
              className="checkout-input"
              type="tel"
              name="phone"
              placeholder="10-digit Mobile Number"
              required
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className="checkout-field">
            <label htmlFor="address">Address</label>
            <textarea
              id="address"
              className="checkout-textarea"
              name="address"
              placeholder="House / Flat No., Street, Landmark"
              required
              rows="3"
              value={formData.address}
              onChange={handleChange}
            />
          </div>

          <div className="checkout-row">
            <div className="checkout-field">
              <label htmlFor="city">City</label>
              <input
                id="city"
                className="checkout-input"
                type="text"
                name="city"
                placeholder="City"
                required
                value={formData.city}
                onChange={handleChange}
              />
            </div>

            <div className="checkout-field">
              <label htmlFor="pincode">Pincode</label>
              <input
                id="pincode"
                className="checkout-input"
                type="text"
                name="pincode"
                placeholder="Pincode"
                required
                value={formData.pincode}
                onChange={handleChange}
              />
            </div>
          </div>

          <h2 className="checkout-section-title">Payment Method</h2>

          <div className="payment-options">
            <label
              className={`payment-option ${
                formData.paymentMethod === "COD" ? "is-selected" : ""
              }`}
            >
              <div className="payment-option__left">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={formData.paymentMethod === "COD"}
                  onChange={handleChange}
                />
                <div>
                  <span className="payment-option__title">
                    Cash on Delivery (COD)
                  </span>
                  <span className="payment-option__sub">
                    Pay via cash and upi
                  </span>
                </div>
              </div>
              <span className="payment-badge">COD</span>
            </label>

            <label
              className={`payment-option ${
                formData.paymentMethod === "RAZORPAY" ? "is-selected" : ""
              }`}
            >
              <div className="payment-option__left">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="RAZORPAY"
                  checked={formData.paymentMethod === "RAZORPAY"}
                  onChange={handleChange}
                />
                <div>
                  <span className="payment-option__title">
                    UPI / Debit &amp; Credit Card (Razorpay)
                  </span>
                  <span className="payment-option__sub">
                    Instant online payment via Razorpay
                  </span>
                </div>
              </div>
              <span className="payment-badge">Razorpay</span>
            </label>
          </div>

          {errorMsg && <p className="checkout-error">{errorMsg}</p>}

          <button
            type="submit"
            className="checkout-submit-btn"
            disabled={isProcessing}
          >
            {isProcessing
              ? "Processing..."
              : formData.paymentMethod === "COD"
              ? `Place Order (COD) — ₹${grandTotal}`
              : `Pay with Razorpay — ₹${grandTotal}`}
          </button>
        </form>

        <aside className="checkout-summary-card">
          <h3>Order Summary ({items.length})</h3>

          <div className="summary-items">
            {items.map((item) => {
              const id = item._id || item.id;
              const qty = Number(item.quantity) || 1;
              return (
                <div key={id} className="summary-item">
                  <div className="summary-item__info">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="summary-item__img"
                      />
                    )}
                    <div>
                      <div className="summary-item__name">{item.name}</div>
                      <div className="summary-item__qty">Qty: {qty}</div>
                    </div>
                  </div>
                  <strong>₹{Number(item.price || 0) * qty}</strong>
                </div>
              );
            })}
          </div>

          <hr className="summary-divider" />

          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>
          <div className="summary-row">
            <span>Delivery Fee</span>
            <span className={deliveryFee === 0 ? "summary-free" : ""}>
              {deliveryFee === 0 ? "Free" : `₹${deliveryFee}`}
            </span>
          </div>
          <div className="summary-total">
            <span>Total</span>
            <span>₹{grandTotal}</span>
          </div>

          {subtotal > 0 && subtotal < 499 && (
            <p className="free-delivery-note">
              ₹{499 - subtotal}  add and get Free Delivery .
            </p>
          )}
        </aside>
      </div>
    </main>
  );
};

export default CheckoutPage;