import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import { ToastProvider } from "./Toast";
import AdminLayout from "./AdminLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import HeroSlides from "./pages/HeroSlides";
import AboutUs from "./pages/AboutUs";
import ResourceCRUD from "./pages/ResourceCRUD";
import Appointments from "./pages/Appointments";
import Messages from "./pages/Messages";
import Emergency from "./pages/Emergency";
import SettingsPage from "./pages/Settings";

function Protected({ children }) {
  const { isAuthenticated, ready } = useAuth();
  if (!ready) return null;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;
  return <AdminLayout>{children}</AdminLayout>;
}

function AdminRoutes() {
  const { ready } = useAuth();
  if (!ready) return null;

  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route path="dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="hero-slides" element={<Protected><HeroSlides /></Protected>} />
      <Route path="about" element={<Protected><AboutUs /></Protected>} />
      <Route path="services" element={<Protected><ResourceCRUD resource="services" /></Protected>} />
      <Route path="doctors" element={<Protected><ResourceCRUD resource="doctors" /></Protected>} />
      <Route path="products" element={<Protected><ResourceCRUD resource="products" /></Protected>} />
      <Route path="categories" element={<Protected><ResourceCRUD resource="categories" /></Protected>} />
      <Route path="reviews" element={<Protected><ResourceCRUD resource="reviews" /></Protected>} />
      <Route path="appointments" element={<Protected><Appointments /></Protected>} />
      <Route path="messages" element={<Protected><Messages /></Protected>} />
      <Route path="emergency" element={<Protected><Emergency /></Protected>} />
      <Route path="settings" element={<Protected><SettingsPage /></Protected>} />
      <Route path="*" element={<Navigate to="dashboard" replace />} />
    </Routes>
  );
}

export default function AdminApp() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AdminRoutes />
      </ToastProvider>
    </AuthProvider>
  );
}
