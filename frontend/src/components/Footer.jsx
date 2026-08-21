import React from "react";
import { Link } from "react-router-dom";
import { Facebook, Instagram, Mail, MapPin, PhoneCall, Twitter, Youtube } from "lucide-react";
import { siteConfig } from "../siteConfig";
import logo from "../assets/home/LOGO.jpeg";

const emergency = import.meta.env.VITE_EMERGENCY_PHONE || siteConfig.contact.emergency;

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <img src={logo} alt="Ujjwal Electrohomeo" className="footer-logo" />
          <h3>CONTACT INFO</h3>
          <p><MapPin size={18} /> <strong>Address:</strong> <a href={siteConfig.mapsUrl} target="_blank" rel="noopener noreferrer">{siteConfig.contact.address}</a></p>
          <p><Mail size={18} /> <strong>Email:</strong> {siteConfig.contact.email}</p>
          <p><PhoneCall size={18} /> <strong>Phone:</strong> {siteConfig.contact.phone}</p>
          <p><PhoneCall size={18} /> <strong>Emergency:</strong> {emergency}</p>
        </div>
        <div>
          <h3>CLINICAL SERVICES</h3>
          {siteConfig.servicesMenu.slice(0, 5).map((service) => (
            <p key={service} className="footer-link">{service}</p>
          ))}
        </div>
        <div>
          <h3>QUICK LINKS</h3>
          {siteConfig.navLinks.map((link) => (
            <Link key={link.to} to={link.to} className="footer-link">{link.label}</Link>
          ))}
          <Link to="/services" className="footer-link">Clinical Services</Link>
          <Link to="/appointment" className="footer-link">Appointment</Link>
        </div>
        <div>
          <h3>DEPARTMENT TIMING</h3>
          <p><strong>OPD:</strong> {siteConfig.timings.opdMorning}<br />{siteConfig.timings.opdEvening}</p>
          <p><strong>Days:</strong> {siteConfig.timings.days}</p>
          <p><strong>Emergency:</strong> {siteConfig.timings.emergency}</p>
          <a className="btn emergency small footer-emergency-btn" href={`tel:${emergency.replace(/\s+/g, "").replace(/[^+\d]/g, "")}`}>
            <PhoneCall size={16} /> Emergency Call
          </a>
          <div className="footer-social">
            <a href={siteConfig.social.facebook} target="_blank" rel="noreferrer"><Facebook size={18} /></a>
            <a href={siteConfig.social.instagram} target="_blank" rel="noreferrer"><Instagram size={18} /></a>
            <a href={siteConfig.social.x} target="_blank" rel="noreferrer"><Twitter size={18} /></a>
            <a href={siteConfig.social.youtube} target="_blank" rel="noreferrer"><Youtube size={18} /></a>
          </div>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>Copyright 2026 Ujjwal Electropathy. All rights reserved.</span>
        <span>Privacy Policy | Terms & Conditions</span>
      </div>
    </footer>
  );
}
