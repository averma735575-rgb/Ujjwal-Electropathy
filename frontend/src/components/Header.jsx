import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, ChevronDown, Clock3, Menu, PhoneCall, X } from "lucide-react";
import { siteConfig } from "../siteConfig";
import TimingModal from "./TimingModal";
import logo from "../assets/home/LOGO.jpeg";

const emergency = import.meta.env.VITE_EMERGENCY_PHONE || siteConfig.contact.emergency;
const formatTel = (value) => value?.replace(/\s+/g, "").replace(/[^+\d]/g, "") || "";

export default function Header() {
  const [navOpen, setNavOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [timingOpen, setTimingOpen] = useState(false);
  const headerRef = useRef(null);

  const closeNav = () => {
    setNavOpen(false);
    setServicesOpen(false);
  };

  // Close the mobile menu when tapping/clicking outside the header, per
  // spec: menu closes on X click, outside click, or nav item selection.
  useEffect(() => {
    if (!navOpen) return undefined;
    const onOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) closeNav();
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("touchstart", onOutside);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("touchstart", onOutside);
    };
  }, [navOpen]);

  return (
    <>
      <div className="topbar">
        <div className="container topbar-row">
          <div>Ujjwal Electropathy - For Any Healthcare Assistance</div>
          <div className="topbar-links">
            <a href={`tel:${formatTel(siteConfig.contact.phone)}`}>{siteConfig.contact.phone}</a>
            <a href={`tel:${formatTel(siteConfig.contact.emergency)}`}>{siteConfig.contact.emergency}</a>
            <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>
            <a href={`mailto:${siteConfig.contact.altEmail}`}>{siteConfig.contact.altEmail}</a>
          </div>
        </div>
      </div>

      <header className="header" ref={headerRef}>
        <div className="container header-row">
          <Link to="/" className="brand" onClick={closeNav}>
            <span className="brand-logo-only">
              <img src={logo} alt="Ujjwal Electrohomeo" className="brand-logo-img" />
            </span>
          </Link>
          <div className="header-actions">
            <button className="btn outline" onClick={() => setTimingOpen(true)}>
              <Clock3 size={18} /> Department Timing
            </button>
            <Link className="btn primary" to="/appointment" aria-label="Book appointment">
              <CalendarDays size={18} /> Appointment
            </Link>
            <a className="btn emergency" href={`tel:${formatTel(emergency)}`} aria-label="Emergency call">
              <PhoneCall size={18} /> Emergency
            </a>
            <button className="menu-toggle" onClick={() => setNavOpen(!navOpen)} aria-label="Toggle menu">
              {navOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        <nav className={navOpen ? "main-nav open" : "main-nav"}>
          <div className="container nav-grid">
            {siteConfig.navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} onClick={closeNav}>
                {link.label}
              </NavLink>
            ))}
            <div className="dropdown">
              <button type="button" onClick={() => setServicesOpen(!servicesOpen)}>
                Clinical Services <ChevronDown size={14} />
              </button>
              <AnimatePresence>
                {servicesOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="dropdown-menu"
                  >
                    {siteConfig.servicesMenu.map((service) => (
                      <Link key={service} to="/services" onClick={closeNav}>
                        {service}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </nav>
      </header>

      <TimingModal open={timingOpen} onClose={() => setTimingOpen(false)} />
    </>
  );
}
