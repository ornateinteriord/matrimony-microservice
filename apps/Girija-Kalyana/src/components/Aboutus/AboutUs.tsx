import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@mui/material";
import card4 from "../../assets/card4.jpg";
import "./Aboutus.scss";
import Navbar from "../navbar/Navbar";
import Footer from "../footer/Footer";
import SEOHead from "../common/SEOHead";
import OrnamentalDivider from "../UI/OrnamentalDivider";

const AboutUs = () => {
  return (
    <>
      <SEOHead
        title="About Us"
        description="Learn about Girija Kalyana Matrimony by Ornate Pvt Ltd, bringing sacred Indian traditions together with modern verified matchmaking."
        canonicalUrl="https://girijakalyana.com/about"
      />
      <Navbar />
      <div className="about-us-container">
        <div className="about-us-inner">
          <section className="about-us-intro">
            <div className="about-us-text">
              <span className="highlight-text">About Girija Kalyana</span>
              <h1 className="main-heading">Where Traditions Meet Trust</h1>
              <h3 className="headingh3">
                Ornate Pvt Ltd • Established March 26<sup>th</sup>, 2012
              </h3>
              <p>
                Girija Kalyana is a dedicated Indian matrimonial platform created to help families and individuals discover compatible life partners with dignity, privacy, and cultural harmony.
              </p>
              <p>
                Backed by over a decade of technology and customer service experience at Ornate Pvt Ltd in Bangalore, our platform combines verified profile onboarding, horoscope and community preferences, and responsive family support.
              </p>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "18px" }}>
                <Button
                  component={Link}
                  to="/register"
                  variant="contained"
                  sx={{ borderRadius: "9999px", px: 3 }}
                >
                  Create Free Profile
                </Button>
                <Button
                  component={Link}
                  to="/membership"
                  variant="outlined"
                  sx={{ borderRadius: "9999px", px: 3 }}
                >
                  View Membership Plans
                </Button>
              </div>
            </div>
            <div className="about-us-image">
              <img src={card4} alt="Girija Kalyana Matrimony" />
            </div>
          </section>

          <section className="about-us-services">
            <OrnamentalDivider width={210} />
            <h2 className="section-title">Our Core Values &amp; Offerings</h2>
            <div className="services-grid">
              <div className="service-card">
                <h4>Verified Onboarding</h4>
                <p>Every registered profile and uploaded photograph is reviewed by our admin verification team.</p>
              </div>
              <div className="service-card">
                <h4>Privacy-First Controls</h4>
                <p>Members control photo visibility and contact details with built-in DPDP Act 2023 safeguards.</p>
              </div>
              <div className="service-card">
                <h4>Cultural Compatibility</h4>
                <p>Detailed profiles covering family roots, education, profession, Rashi, Nakshatra, and partner preferences.</p>
              </div>
              <div className="service-card">
                <h4>Dedicated Support</h4>
                <p>Reach our Bangalore support desk directly by phone or email for matchmaking and membership assistance.</p>
              </div>
            </div>
          </section>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default AboutUs;
