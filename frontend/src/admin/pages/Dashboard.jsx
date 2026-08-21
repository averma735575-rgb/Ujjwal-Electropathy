import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";
import {
  GalleryHorizontal, Stethoscope, Users, Package, Tags,
  CalendarCheck, CalendarClock, MessageSquare, PhoneCall, Star
} from "lucide-react";
import { EmptyState } from "../ui";

const CARDS = [
  { key: "heroSlides", label: "Total Hero Slides", icon: GalleryHorizontal, to: "/admin/hero-slides" },
  { key: "activeServices", label: "Active Services", icon: Stethoscope, to: "/admin/services" },
  { key: "doctors", label: "Total Doctors", icon: Users, to: "/admin/doctors" },
  { key: "products", label: "Total Products", icon: Package, to: "/admin/products" },
  { key: "categories", label: "Total Categories", icon: Tags, to: "/admin/categories" },
  { key: "pendingAppointments", label: "Pending Appointments", icon: CalendarClock, to: "/admin/appointments" },
  { key: "confirmedAppointments", label: "Confirmed Appointments", icon: CalendarCheck, to: "/admin/appointments" },
  { key: "contactMessages", label: "Contact Messages", icon: MessageSquare, to: "/admin/messages" },
  { key: "emergencyRequests", label: "Emergency Requests", icon: PhoneCall, to: "/admin/emergency" },
  { key: "reviews", label: "Patient Reviews", icon: Star, to: "/admin/reviews" }
];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function load() {
    setLoading(true);
    api.get("/dashboard/stats")
      .then((res) => setData(res.data.data))
      .catch(() => setError("Unable to load dashboard statistics. Please try again."))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  if (loading) return <div className="a-page"><p>Loading dashboard...</p></div>;
  if (error) return <div className="a-page"><div className="a-alert error">{error}</div></div>;

  const counts = data?.counts || {};
  const recent = data?.recent || {};

  return (
    <div className="a-page">
      <div className="a-page-head">
        <h1>Dashboard</h1>
        <button type="button" className="btn outline" onClick={load}>Refresh</button>
      </div>

      <div className="a-stat-grid">
        {CARDS.map(({ key, label, icon: Icon, to }) => (
          <Link key={key} to={to} className="a-stat-card a-stat-card-link">
            <div className="a-stat-icon"><Icon size={20} /></div>
            <div>
              <div className="a-stat-value">{counts[key] ?? 0}</div>
              <div className="a-stat-label">{label}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="a-recent-grid">
        <RecentPanel title="Recent Appointments" items={recent.appointments} empty="No recent appointments.">
          {(item) => (
            <>
              <strong>{item.patientName}</strong>
              <span>{item.appointmentDate} • {item.appointmentTime}</span>
              <span className={`a-pill status-${item.status?.toLowerCase()}`}>{item.status}</span>
            </>
          )}
        </RecentPanel>

        <RecentPanel title="Recent Contact Messages" items={recent.messages} empty="No recent messages.">
          {(item) => (
            <>
              <strong>{item.name}</strong>
              <span>{item.email}</span>
              <span className={`a-pill status-${item.status?.toLowerCase()}`}>{item.status}</span>
            </>
          )}
        </RecentPanel>

        <RecentPanel title="Recent Orders" items={recent.orders} empty="No recent orders.">
          {(item) => (
            <>
              <strong>{item.customerName}</strong>
              <span>₹{item.total}</span>
              <span className={`a-pill status-${item.status?.toLowerCase()}`}>{item.status}</span>
            </>
          )}
        </RecentPanel>

        <RecentPanel title="Recent Emergency Requests" items={recent.emergency} empty="No recent emergency requests.">
          {(item) => (
            <>
              <strong>{item.name}</strong>
              <span>{item.phone}</span>
              <span className={`a-pill status-${item.status?.toLowerCase()}`}>{item.status}</span>
            </>
          )}
        </RecentPanel>
      </div>
    </div>
  );
}

function RecentPanel({ title, items, empty, children }) {
  return (
    <div className="a-panel">
      <h3>{title}</h3>
      {items && items.length ? (
        <ul className="a-recent-list">
          {items.map((item) => (
            <li key={item._id}>{children(item)}</li>
          ))}
        </ul>
      ) : (
        <EmptyState text={empty} />
      )}
    </div>
  );
}
