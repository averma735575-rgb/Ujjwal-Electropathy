import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, GalleryHorizontal, Info, Stethoscope, Users, Package,
  Tags, CalendarCheck, MessageSquare, PhoneCall, Star, Settings as SettingsIcon,
  Globe, LogOut, Menu, X
} from "lucide-react";
import { useAuth } from "./AuthContext";
import logo from "../assets/home/LOGO.jpeg";

const NAV = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/hero-slides", label: "Hero Slides", icon: GalleryHorizontal },
  { to: "/admin/about", label: "About Us", icon: Info },
  { to: "/admin/services", label: "Clinical Services", icon: Stethoscope },
  { to: "/admin/doctors", label: "Doctors Team", icon: Users },
  { to: "/admin/products", label: "Products / Medicines", icon: Package },
  { to: "/admin/categories", label: "Product Categories", icon: Tags },
  { to: "/admin/appointments", label: "Appointments", icon: CalendarCheck },
  { to: "/admin/messages", label: "Contact Messages", icon: MessageSquare },
  { to: "/admin/emergency", label: "Emergency Calls", icon: PhoneCall },
  { to: "/admin/reviews", label: "Patient Reviews", icon: Star },
  { to: "/admin/settings", label: "Settings", icon: SettingsIcon }
];

export default function AdminLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/admin/login");
  }

  return (
    <div className={`admin-shell${collapsed ? " collapsed" : ""}`}>
      <button
        type="button"
        className="admin-mobile-toggle"
        onClick={() => setMobileOpen((v) => !v)}
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      <aside className={`admin-sidebar${mobileOpen ? " open" : ""}`}>
        <div className="admin-sidebar-head">
          <img src={logo} alt="Ujjwal Electrohomeo" className="admin-sidebar-logo" />
          {!collapsed && <span>Admin Panel</span>}
          <button
            type="button"
            className="admin-collapse-btn"
            onClick={() => setCollapsed((v) => !v)}
            aria-label="Collapse sidebar"
          >
            <Menu size={16} />
          </button>
        </div>

        <nav className="admin-nav" onClick={() => setMobileOpen(false)}>
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `admin-nav-link${isActive ? " active" : ""}`}
              title={label}
            >
              <Icon size={18} />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-foot">
          <a href="/" target="_blank" rel="noreferrer" className="admin-nav-link" title="View Website">
            <Globe size={18} />
            {!collapsed && <span>View Website</span>}
          </a>
          <button type="button" className="admin-nav-link logout" onClick={handleLogout} title="Logout">
            <LogOut size={18} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {mobileOpen && <div className="admin-overlay" onClick={() => setMobileOpen(false)} />}

      <div className="admin-main">
        <header className="admin-topbar">
          <div />
          <div className="admin-topbar-user">
            <span>{user?.name || "Admin"}</span>
          </div>
        </header>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
