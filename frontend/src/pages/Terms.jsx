import React from "react";
import { Link } from "react-router-dom";

const TermsPage = () => {
  const sections = [
    {
      title: "1. Acceptance of Terms",
      body: "By accessing or placing an order on GreenKart., you agree to be bound by these Terms & Conditions and our Privacy Policy. If you do not agree with any part of these terms, please refrain from using the platform.",
    },
    {
      title: "2. Account & Eligibility",
      body: "You must be at least 18 years old or using the platform under the supervision of a parent or legal guardian. You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account.",
    },
    {
      title: "3. Products, Pricing & Availability",
      body: "We strive to display accurate product descriptions, images, and prices across Grocery, Electronics, and Clothes. All prices are listed in Indian Rupees (INR) inclusive of applicable taxes unless stated otherwise. Product availability and prices may change without prior notice.",
    },
    {
      title: "4. Orders & Payments",
      body: "An order is confirmed once payment is verified (for prepaid orders via UPI/Card/Netbanking) or upon order confirmation (for Cash on Delivery). GreenKart. reserves the right to cancel any order in case of stock unavailability, pricing errors, or suspected fraudulent activity.",
    },
    {
      title: "5. Shipping & Delivery",
      body: "Estimated delivery timelines are displayed at checkout and depend on your delivery pincode and product category. Delays caused by weather, courier disruptions, or incorrect delivery addresses are beyond our direct control, though we will assist in tracking and resolution.",
    },
    {
      title: "6. Cancellations, Returns & Refunds",
      body: "Orders can be cancelled prior to dispatch without cancellation fees. Eligible items in Electronics and Clothes may be returned or exchanged within 7 days of delivery if unused and in original packaging. Perishable Grocery items are non-returnable unless delivered damaged, expired, or incorrect. Approved refunds are processed back to the original payment method within 5–7 business days.",
    },
    {
      title: "7. Intellectual Property",
      body: "All logos, text, graphics, UI designs, and software code on GreenKart. belong to GreenKart. and may not be copied, reproduced, or distributed without prior written permission.",
    },
    {
      title: "8. Limitation of Liability & Governing Law",
      body: "To the maximum extent permitted by Indian law, GreenKart. shall not be liable for indirect or consequential damages arising from platform use. These terms are governed by the laws of India.",
    },
    {
      title: "9. Contact & Grievance Redressal",
      body: "For order support, complaints, or legal queries, reach out through our Contact page. We acknowledge consumer grievances within 48 hours and aim to resolve them promptly.",
    },
  ];

  return (
    <main style={{ maxWidth: "860px", margin: "40px auto", padding: "0 20px", lineHeight: "1.7" }}>
      <header style={{ marginBottom: "28px", borderBottom: "1px solid #e5e7eb", paddingBottom: "16px" }}>
        <h1 style={{ fontSize: "2rem", marginBottom: "6px" }}>Terms &amp; Conditions</h1>
        <p style={{ color: "#6b7280", fontSize: "0.95rem" }}>
          Last updated: November 2026 • Applicable to all orders placed on GreenKart.
        </p>
      </header>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        {sections.map((sec) => (
          <section key={sec.title}>
            <h2 style={{ fontSize: "1.15rem", marginBottom: "6px", color: "#111827" }}>
              {sec.title}
            </h2>
            <p style={{ color: "#374151", margin: 0 }}>{sec.body}</p>
          </section>
        ))}
      </div>

      <footer style={{ marginTop: "32px", paddingTop: "16px", borderTop: "1px solid #e5e7eb", display: "flex", gap: "16px" }}>
        <Link to="/privacy">Privacy Policy</Link>
        <Link to="/contact">Contact Support</Link>
      </footer>
    </main>
  );
};

export default TermsPage;