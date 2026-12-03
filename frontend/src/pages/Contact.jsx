import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/Contact.css";

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    category: "General Inquiry",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const contactDetails = [
    {
      id: "email",
      label: "Email Support",
      value: "support@greenkart.store",
      note: "Response within 24 hours",
    },
    {
      id: "phone",
      label: "Customer Care",
      value: "+91 98000 00000",
      note: "Mon – Sat, 9:00 AM – 7:00 PM IST",
    },
    {
      id: "categories",
      label: "Store Categories",
      value: "Electronics • Clothes • Grocery",
      note: "Dedicated help for all departments",
    },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setFormData({
      name: "",
      email: "",
      category: "General Inquiry",
      message: "",
    });
  };

  return (
    <main className="contact-page">
      <div className="contact-container">
        {/* Top Header */}
        <div className="contact-header">
          <Link to="/" className="contact-brand-pill">
            GreenKart<span>.</span>
          </Link>
          <h1 className="contact-title">Get in touch</h1>
          <p className="contact-subtitle">
            Questions about electronics, clothes, grocery orders, or anything else? Drop us a
            message and our team will get back to you.
          </p>
        </div>

        {/* Main Split Grid */}
        <div className="contact-grid">
          {/* Left Column: Contact Info Cards */}
          <aside className="contact-info-panel">
            <div className="info-cards">
              {contactDetails.map((item) => (
                <div key={item.id} className="info-card">
                  <span className="info-label">{item.label}</span>
                  <p className="info-value">{item.value}</p>
                  <span className="info-note">{item.note}</span>
                </div>
              ))}
            </div>
          </aside>

          {/* Right Column: Contact Form */}
          <section className="contact-form-card" aria-label="Contact Form">
            {submitted ? (
              <div className="success-box">
                <div className="success-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <h2 className="success-title">Message sent</h2>
                <p className="success-text">
                  Thanks for reaching out to GreenKart. We have received your message and will reply
                  shortly.
                </p>
                <button
                  type="button"
                  className="submit-btn"
                  onClick={() => setSubmitted(false)}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="contact-form">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name">Your Name</label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      placeholder="Enter your name"
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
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
                </div>

                <div className="form-group">
                  <label htmlFor="category">Topic / Category</label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Clothes">Clothes</option>
                    <option value="Grocery">Grocery</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="message">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    rows="5"
                    required
                    placeholder="Write your message here..."
                    value={formData.message}
                    onChange={handleChange}
                  />
                </div>

                <button type="submit" className="submit-btn">
                  Send Message
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </button>
              </form>
            )}
          </section>
        </div>
      </div>
    </main>
  );
};

export default ContactPage;