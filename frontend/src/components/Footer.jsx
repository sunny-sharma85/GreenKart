import { Link, useLocation } from "react-router-dom";
import "../styles/Footer.css";

const Footer = () => {
  const { pathname } = useLocation();

  const categoryLinks = [
    { name: "All Products", to: "/", category: "All" },
    { name: "Electronics", to: "/", category: "Electronics" },
    { name: "Clothes", to: "/", category: "Clothes" },
    { name: "Grocery", to: "/", category: "Grocery" },
  ];

  const companyLinks = [
    { name: "About Us", to: "/about" },
    { name: "Contact Us", to: "/contact" },
    { name: "Privacy Policy", to: "/privacy" },
    { name: "Terms of Service", to: "/terms" },
  ];

  const handleCategoryClick = () => {
    if (pathname === "/") {
      const target = document.getElementById("products-section");
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-top">
          {/* Brand Logo, Tagline & Social Icons */}
          <div className="footer-brand">
            <Link to="/" className="brand-logo">
              GreenKart<span>.</span>
            </Link>
            <p className="footer-tagline">
              Your everyday destination for smart electronics, minimal fashion, and fresh groceries.
            </p>

            {/* Social Media Icons with Default Brand Colors */}
            <div className="social-links">
              {/* Instagram */}
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="social-icon instagram"
                aria-label="Instagram"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>

              {/* Facebook */}
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="social-icon facebook"
                aria-label="Facebook"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="social-icon youtube"
                aria-label="YouTube"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>

              {/* X (Twitter) */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="social-icon twitter"
                aria-label="X"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Link Columns */}
          <div className="footer-links-grid">
            <div className="footer-col">
              <h4 className="footer-heading">Categories</h4>
              <ul>
                {categoryLinks.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.to}
                      state={{ category: link.category }}
                      onClick={handleCategoryClick}
                      className="footer-link"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-heading">Company</h4>
              <ul>
                {companyLinks.map((link) => (
                  <li key={link.name}>
                    <Link to={link.to} className="footer-link">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} GreenKart. All rights reserved.</p>
          <p className="footer-note">Electronics • Clothes • Grocery</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;