import React, { useState } from "react";
import "./Footer.scss";
import { FaFacebookF, FaLinkedinIn, FaTwitter, FaUserTie, FaYoutube } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "../../utils/toast";

function Footer() {
  const navigate = useNavigate();
  const [newsletterEmail, setNewsletterEmail] = useState("");

  const handleSocialClick = (_platform: string) => {
    // Optional social links handler
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const email = newsletterEmail.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }
    setNewsletterEmail("");
    toast.success("Subscribed to Girija Kalyana community updates");
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Top Section: Main Content */}
        <div className="footer-top">
          {/* Left Column: Brand & Newsletter & Promoter CTA */}
          <div className="footer-brand-section">
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "14px" }}>
              <img
                src="/girija-logo.png"
                alt="Girija Kalyana"
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: "8px",
                  objectFit: "cover",
                  border: "1px solid rgba(212, 175, 55, 0.45)",
                  flexShrink: 0,
                }}
              />
              <h2 className="footer-brand-name" style={{ margin: 0 }}>
                Girija Kalyana
              </h2>
            </div>
            <p className="footer-brand-description">
              A trusted family matrimony service. Connect with your life partner within your community with authenticity, dignity, and modern privacy controls.
            </p>

            <div className="footer-promoter-cta">
              <button
                type="button"
                className="footer-promoter-btn"
                onClick={() => navigate("/promoter/login")}
                title="Access the Promoter Portal"
              >
                <FaUserTie className="promoter-btn-icon" />
                <span>Login as a Promoter</span>
              </button>
            </div>

            <form className="footer-newsletter" onSubmit={handleNewsletterSubmit}>
              <h4 className="newsletter-title">Join Our Newsletter</h4>
              <div className="newsletter-input-group">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="footer-input"
                />
                <button type="submit" className="footer-button">
                  Subscribe
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Stacked Links Grid */}
          <div className="footer-links-grid">
            <div className="footer-link-group">
              <h3 className="footer-heading">Company</h3>
              <ul className="footer-list">
                <li>
                  <Link to="/" className="footer-nav-link">Home</Link>
                </li>
                <li>
                  <Link to="/about" className="footer-nav-link">About Us</Link>
                </li>
                <li>
                  <Link to="/service" className="footer-nav-link">Services</Link>
                </li>
                <li>
                  <Link to="/membership" className="footer-nav-link">Membership Plans</Link>
                </li>
              </ul>
            </div>

            <div className="footer-link-group">
              <h3 className="footer-heading">Partner Program</h3>
              <ul className="footer-list">
                <li>
                  <Link to="/promoter/login" className="footer-nav-link">Promoter Login</Link>
                </li>
                <li>
                  <Link to="/promoter/register" className="footer-nav-link">Become a Promoter</Link>
                </li>
              </ul>
            </div>

            <div className="footer-link-group">
              <h3 className="footer-heading">Legal &amp; Compliance</h3>
              <ul className="footer-list">
                <li>
                  <Link to="/privacy-policy" className="footer-nav-link">Privacy Policy (DPDP 2023)</Link>
                </li>
                <li>
                  <Link to="/terms" className="footer-nav-link">Terms and Conditions</Link>
                </li>
                <li>
                  <Link to="/cookie-policy" className="footer-nav-link">Cookie Policy</Link>
                </li>
                <li>
                  <Link to="/refund-policy" className="footer-nav-link">Refund &amp; Cancellation</Link>
                </li>
                <li>
                  <Link to="/data-disclosure" className="footer-nav-link">Data Collection Disclosure</Link>
                </li>
              </ul>
            </div>

            <div className="footer-link-group">
              <h3 className="footer-heading">Contact</h3>
              <ul className="footer-list contact-list">
                <li><span className="accent-text">Email:</span> ornateinteriord@gmail.com</li>
                <li><span className="accent-text">Call:</span> +91 91488 24442</li>
                <li>
                  <Link to="/contact" className="contact-link">Contact Support</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Section: Socials & Copyright */}
        <div className="footer-bottom">
          <div className="footer-copyright">
            Copyright &copy; {new Date().getFullYear()} Girija Kalyana. All rights reserved.
          </div>

          <div className="social-icons">
            <span className="social-icon" onClick={() => handleSocialClick("facebook")} aria-label="Facebook">
              <FaFacebookF />
            </span>
            <span className="social-icon" onClick={() => handleSocialClick("twitter")} aria-label="Twitter">
              <FaTwitter />
            </span>
            <span className="social-icon" onClick={() => handleSocialClick("linkedin")} aria-label="LinkedIn">
              <FaLinkedinIn />
            </span>
            <span className="social-icon" onClick={() => handleSocialClick("youtube")} aria-label="YouTube">
              <FaYoutube />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
