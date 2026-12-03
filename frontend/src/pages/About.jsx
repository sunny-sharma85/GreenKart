import { Link } from "react-router-dom";
import "../styles/About.css";

const AboutPage = () => {
  const pillars = [
    {
      id: "electronics",
      tag: "ELECTRONICS",
      title: "Everyday Tech That Works",
      description:
        "From daily accessories to smart essentials, we focus on reliable, clean, and practical gadgets.",
    },
    {
      id: "clothes",
      tag: "CLOTHES",
      title: "Minimal & Comfortable Wear",
      description:
        "Thoughtful fits, breathable fabrics, and timeless pieces built for everyday wear without clutter.",
    },
    {
      id: "grocery",
      tag: "GROCERY",
      title: "Fresh & Daily Staples",
      description:
        "Dependable groceries and kitchen essentials curated for quality, freshness, and convenience.",
    },
  ];

  const stats = [
    { label: "Core Categories", value: "3+" },
    { label: "Curated Essentials", value: "100+" },
    { label: "Customer Support", value: "24/7" },
  ];

  return (
    <main className="about-page">
      <div className="about-container">
        {/* Hero / Intro */}
        <section className="about-hero">
          <Link to="/" className="about-brand-pill">
            GreenKart<span>.</span>
          </Link>
          <h1 className="about-title">
            Simpler shopping for electronics, clothes, and daily grocery.
          </h1>
          <p className="about-subtitle">
            GreenKart is built around a straightforward idea: you should not have to jump across
            noisy apps for everyday needs. We bring clean design, dependable products, and a smooth
            shopping experience under one roof.
          </p>
          <div className="about-actions">
            <Link to="/products" className="about-btn primary">
              Explore Products
            </Link>
            <Link to="/contact" className="about-btn secondary">
              Contact Us
            </Link>
          </div>
        </section>

        {/* Stats Strip */}
        <section className="about-stats" aria-label="Store Highlights">
          {stats.map((item) => (
            <div key={item.label} className="stat-card">
              <strong className="stat-value">{item.value}</strong>
              <span className="stat-label">{item.label}</span>
            </div>
          ))}
        </section>

        {/* Three Core Categories */}
        <section className="about-pillars" aria-label="What We Offer">
          <div className="section-head">
            <h2>What we focus on</h2>
            <p>Three everyday departments designed with clarity and care.</p>
          </div>

          <div className="pillars-grid">
            {pillars.map((pillar) => (
              <article key={pillar.id} className="pillar-card">
                <span className="pillar-tag">{pillar.tag}</span>
                <h3 className="pillar-title">{pillar.title}</h3>
                <p className="pillar-desc">{pillar.description}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};

export default AboutPage;