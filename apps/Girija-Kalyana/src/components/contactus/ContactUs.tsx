import React, { useEffect, useState } from "react";
import "./ContactUs.scss";
import Navbar from "../navbar/Navbar";
import Footer from "../footer/Footer";
import SEOHead from "../common/SEOHead";
import { FaMapMarkerAlt, FaEnvelope, FaPhoneAlt } from "react-icons/fa";
import { toast } from "react-toastify";
import OrnamentalDivider from "../UI/OrnamentalDivider";

const ContactUs = () => {
  const [consentChecked, setConsentChecked] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentChecked) {
      toast.error("Please agree to the privacy consent before sending your message.");
      return;
    }
    toast.success("Thank you! Your inquiry has been sent to our matrimonial support desk.");
  };

  return (
    <>
      <SEOHead
        title="Contact Us"
        description="Reach out to Girija Kalyana Matrimony support desk and Grievance Officer in Bangalore, Karnataka for matchmaking and billing assistance."
        canonicalUrl="https://girijakalyana.com/contact"
      />
      <Navbar />

      <div className="contact-container">
        <div className="contact-header">
          <h1>Contact Us — Get In Touch</h1>
          <OrnamentalDivider width={200} />
          <p>
            We&apos;re here to assist your family. Reach out with any questions, profile verification requests, or membership inquiries.
          </p>
        </div>

        <div className="contact-content-wrapper">
          <div className="contact-columns">
            <div className="contact-details-column">
              <div className="contact-details">
                <div className="contact-card">
                  <div className="icon-wrapper">
                    <FaMapMarkerAlt />
                  </div>
                  <div className="card-content">
                    <h3>Our Office</h3>
                    <p>#148/E, 2nd Floor, 17th Main Vijaynagar, Bangalore - 560040</p>
                  </div>
                </div>

                <div className="contact-card">
                  <div className="icon-wrapper">
                    <FaEnvelope />
                  </div>
                  <div className="card-content">
                    <h3>Email Us</h3>
                    <p>ornateinteriord@gmail.com</p>
                  </div>
                </div>

                <div className="contact-card">
                  <div className="icon-wrapper">
                    <FaPhoneAlt />
                  </div>
                  <div className="card-content">
                    <h3>Call Us</h3>
                    <p>+91 91488 24442 / 080-23409697</p>
                  </div>
                </div>
              </div>

              <div className="map-container">
                <iframe
                  title="Office Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.8962451381395!2d77.53483931482202!3d12.978474990851412!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae3ddb4a037b3f%3A0x6b77d6f5f3e0980!2sVijaynagar%2C%20Bengaluru%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1620000000000!5m2!1sen!2sin"
                  width="100%"
                  height="250"
                  style={{ border: 0, display: "block" }}
                  allowFullScreen={false}
                  loading="lazy"
                ></iframe>
              </div>
            </div>

            <div className="contact-form-column">
              <div className="form-header">
                <h3>Send Us a Message</h3>
                <p>We typically respond within 24 hours</p>
              </div>
              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="name">Your Name</label>
                  <input type="text" id="name" placeholder="Full Name" required />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Your Email</label>
                  <input type="email" id="email" placeholder="name@example.com" required />
                </div>

                <div className="form-group">
                  <label htmlFor="subject">Subject</label>
                  <input type="text" id="subject" placeholder="How can we help?" />
                </div>

                <div className="form-group">
                  <label htmlFor="message">Your Message</label>
                  <textarea id="message" placeholder="Type your message here..." rows={5} required></textarea>
                </div>

                <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", margin: "14px 0" }}>
                  <input
                    type="checkbox"
                    id="contactConsent"
                    required
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    style={{ marginTop: "3px", width: "18px", height: "18px", accentColor: "#722F43" }}
                  />
                  <label htmlFor="contactConsent" style={{ fontSize: "0.85rem", color: "#77716E", lineHeight: 1.45 }}>
                    I consent to Girija Kalyana collecting and processing my contact details in accordance with the{" "}
                    <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" style={{ color: "#722F43", textDecoration: "underline" }}>
                      Privacy Policy (DPDP Act 2023)
                    </a>{" "}
                    and{" "}
                    <a href="/terms" target="_blank" rel="noopener noreferrer" style={{ color: "#722F43", textDecoration: "underline" }}>
                      Terms and Conditions
                    </a>.
                  </label>
                </div>

                <div className="button-group">
                  <button
                    type="submit"
                    disabled={!consentChecked}
                    style={{
                      opacity: consentChecked ? 1 : 0.6,
                      cursor: consentChecked ? "pointer" : "not-allowed",
                      backgroundColor: "#722F43",
                      color: "#FFFFFF",
                    }}
                  >
                    Send Message
                  </button>
                  <button
                    type="reset"
                    onClick={() => setConsentChecked(false)}
                    style={{
                      backgroundColor: "transparent",
                      color: "#722F43",
                      border: "1px solid #722F43",
                    }}
                  >
                    Clear Form
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default ContactUs;
