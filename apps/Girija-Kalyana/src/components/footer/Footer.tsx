import React from "react";
import "./Footer.scss";
import { FaFacebookF, FaTwitter, FaLinkedinIn, FaYoutube } from "react-icons/fa";
import { Link } from "react-router-dom";
import BrandLogo from "../UI/BrandLogo";

function Footer() {
  const handleSocialClick = (platform: string) => {
    const urls: Record<string, string> = {
      facebook: "https://facebook.com",
      twitter: "https://twitter.com",
      linkedin: "https://linkedin.com",
      youtube: "https://youtube.com",
    };
    if (urls[platform]) window.open(urls[platform], "_blank", "noopener,noreferrer");
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          <div className="footer-section">
            <div style={{ marginBottom: "14px" }}>
              <BrandLogo variant="light" />
            </div>
            <p className="footer-text">
              A trusted Indian matrimonial platform dedicated to connecting families and verified profiles with dignity, tradition, and privacy.
            </p>
          </div>

          <div className="footer-section">
            <h3 className="footer-heading">Quick Links</h3>
            <ul className="footer-list">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/service">Services</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/membership">Membership Plans</Link></li>
              <li><Link to="/register">Register Free</Link></li>
              <li><Link to="/promoter/login">Promoter Login</Link></li>
              <li><Link to="/promoter/register">Become a Promoter</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h3 className="footer-heading">Legal &amp; Compliance</h3>
            <ul className="footer-list">
              <li><Link to="/privacy-policy">Privacy Policy (DPDP Act)</Link></li>
              <li><Link to="/terms">Terms &amp; Conditions</Link></li>
              <li><Link to="/cookie-policy">Cookie Policy</Link></li>
              <li><Link to="/refund-policy">Refund Policy</Link></li>
              <li><Link to="/data-disclosure">Data Collection Disclosure</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h3 className="footer-heading">Contact Us</h3>
            <p className="footer-text">Email: ornateinteriord@gmail.com</p>
            <p className="footer-text">Call Us: +91 91488 24442 / 080-23409697</p>
            <p className="footer-text">#148/E, 2nd Floor, 17th Main Vijaynagar, Bangalore - 560040</p>
          </div>
        </div>

        <div className="social-icons">
          <button
            type="button"
            className="social-icon"
            onClick={() => handleSocialClick("facebook")}
            aria-label="Facebook"
          >
            <FaFacebookF />
          </button>
          <button
            type="button"
            className="social-icon"
            onClick={() => handleSocialClick("twitter")}
            aria-label="Twitter"
          >
            <FaTwitter />
          </button>
          <button
            type="button"
            className="social-icon"
            onClick={() => handleSocialClick("linkedin")}
            aria-label="LinkedIn"
          >
            <FaLinkedinIn />
          </button>
          <button
            type="button"
            className="social-icon"
            onClick={() => handleSocialClick("youtube")}
            aria-label="YouTube"
          >
            <FaYoutube />
          </button>
        </div>

        <div className="footer-copyright">
          Copyright © {new Date().getFullYear()} Girija Kalyana (Ornate Pvt Ltd). All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
