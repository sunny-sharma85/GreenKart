import "../styles/PrivacyPolicy.css";

import { Link } from "react-router-dom";

const PrivacyPolicyPage = () => {
  const sections = [
    {
      id: "information-we-collect",
      title: "1. Information We Collect",
      points: [
        "Account details such as your name and email address when you register or sign in.",
        "Order and delivery details needed to process purchases across electronics, clothes, and grocery items.",
        "Support messages or inquiries you send us through the Contact Us page.",
      ],
    },
    {
      id: "how-we-use-data",
      title: "2. How We Use Your Information",
      points: [
        "To create and manage your GreenKart account, cart, and saved preferences.",
        "To fulfill orders, provide customer support, and communicate important service updates.",
        "To maintain platform security, prevent abuse, and improve website performance.",
      ],
    },
    {
      id: "cookies-and-storage",
      title: "3. Cookies & Local Storage",
      points: [
        "We use browser storage and essential session data to keep you signed in and preserve cart state.",
        "You can clear or manage cookies and site data anytime through your browser settings.",
      ],
    },
    {
      id: "data-protection",
      title: "4. Data Security & Sharing",
      points: [
        "We do not sell your personal information to third parties.",
        "We apply reasonable technical safeguards to protect account credentials and user records.",
      ],
    },
    {
      id: "your-rights",
      title: "5. Your Choices & Contact",
      points: [
        "You can request updates or removal of your account information whenever needed.",
        "For privacy-related questions, reach out via our Contact Us page or support@greenkart.store.",
      ],
    },
  ];

  return (
    <main className="policy-page">
      <div className="policy-container">
        {/* Header */}
        <header className="policy-header">
          <Link to="/" className="policy-brand-pill">
            GreenKart<span>.</span>
          </Link>
          <span className="policy-badge">LEGAL & PRIVACY</span>
          <h1 className="policy-title">Privacy Policy</h1>
          <p className="policy-updated">Last updated: November 2026</p>
          <p className="policy-intro">
            Your privacy matters at GreenKart. This policy explains what information we collect, how
            we use it, and how we keep your experience safe while shopping on our platform.
          </p>
        </header>

        {/* Policy Sections */}
        <div className="policy-list">
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="policy-card">
              <h2 className="policy-heading">{section.title}</h2>
              <ul className="policy-points">
                {section.points.map((point, index) => (
                  <li key={index}>{point}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        {/* Bottom Help Note */}
        <div className="policy-footer-note">
          <p>Have questions about how your data is handled?</p>
          <Link to="/contact" className="policy-contact-link">
            Go to Contact Us →
          </Link>
        </div>
      </div>
    </main>
  );
};

export default PrivacyPolicyPage;