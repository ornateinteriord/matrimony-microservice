import React from "react";
import { LuNewspaper, LuCoffee } from "react-icons/lu";
import { IoSearchOutline, IoCallOutline } from "react-icons/io5";
import { TbUsers } from "react-icons/tb";
import { GrBook } from "react-icons/gr";
import Navbar from "../navbar/Navbar";
import Footer from "../footer/Footer";
import SEOHead from "../common/SEOHead";
import OrnamentalDivider from "../UI/OrnamentalDivider";
import "./Servieces.scss";

const Services = () => {
  const services = [
    {
      icon: <LuNewspaper style={{ fontSize: "28px", color: "#FAF6F0" }} />,
      title: "Share Your Expectations",
      description:
        "A dedicated Relationship Manager understands your family values and partner preferences for personalized assistance.",
    },
    {
      icon: <IoSearchOutline style={{ fontSize: "28px", color: "#FAF6F0" }} />,
      title: "Expert Match Search",
      description:
        "Your Relationship Manager searches verified member profiles to identify strong matches across community and career criteria.",
    },
    {
      icon: <GrBook style={{ fontSize: "28px", color: "#FAF6F0" }} />,
      title: "Curated Shortlists",
      description:
        "Carefully reviewed profiles matching your criteria are curated and shared with your family.",
    },
    {
      icon: <IoCallOutline style={{ fontSize: "28px", color: "#FAF6F0" }} />,
      title: "Guided Communication",
      description:
        "Coordinated outreach to prospective families ensures respectful and timely communication.",
    },
    {
      icon: <LuCoffee style={{ fontSize: "28px", color: "#FAF6F0" }} />,
      title: "Facilitated Introductions",
      description:
        "Facilitated introductions and meetings arranged once mutual interest is confirmed.",
    },
    {
      icon: <TbUsers style={{ fontSize: "28px", color: "#FAF6F0" }} />,
      title: "Happy Assisted Matches",
      description: "Personalized Assistance Service — reach out to our Bangalore desk for enrollment details.",
    },
  ];

  return (
    <>
      <SEOHead
        title="Matrimonial Services"
        description="Explore Girija Kalyana assisted matchmaking services, personalized relationship managers, and verified partner search."
        canonicalUrl="https://girijakalyana.com/service"
      />
      <Navbar />
      <div className="servicebody">
        <div className="service-inner">
          <h1
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              color: "#292323",
              fontSize: "clamp(1.85rem, 3vw, 2.5rem)",
            }}
          >
            Assisted Matrimonial Service Advantages
          </h1>
          <OrnamentalDivider width={220} />
          <p style={{ color: "#77716E", maxWidth: "620px", margin: "8px auto 0", lineHeight: 1.6 }}>
            Thoughtful, family-oriented assistance for those seeking guided matchmaking support.
          </p>

          <div className="service-grid">
            {services.map((service, index) => (
              <div className="service-card" key={index}>
                <div className="icon-wrapper">{service.icon}</div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>
            ))}
          </div>

          <div className="happydiv">
            <p id="happy">Personalized Assisted Matrimony</p>
            <p>Contact our team at +91 91488 24442 or ornateinteriord@gmail.com to learn more.</p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Services;
