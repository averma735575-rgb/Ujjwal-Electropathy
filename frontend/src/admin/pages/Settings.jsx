import React, { useEffect, useState } from "react";
import { api } from "../../api";
import { useToast } from "../Toast";
import { AField, ACheckbox } from "../ui";

export default function Settings() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    api.get("/settings").then((res) => setForm(res.data.data || {})).catch(() => toast.error("Unable to load settings."));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (path, value) => {
    setForm((f) => {
      const next = { ...f };
      const keys = path.split(".");
      let obj = next;
      for (let i = 0; i < keys.length - 1; i++) {
        obj[keys[i]] = { ...(obj[keys[i]] || {}) };
        obj = obj[keys[i]];
      }
      obj[keys[keys.length - 1]] = value;
      return next;
    });
  };
  const get = (path) => path.split(".").reduce((o, k) => (o ? o[k] : ""), form);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put("/settings", form);
      setForm(res.data.data);
      toast.success("Settings updated successfully.");
    } catch {
      toast.error("Unable to save changes.");
    } finally {
      setSaving(false);
    }
  }

  if (!form) return <div className="a-page"><p>Loading...</p></div>;

  return (
    <div className="a-page">
      <div className="a-page-head"><h1>Settings</h1></div>
      <form className="a-form" onSubmit={handleSave}>
        <div className="a-panel">
          <h3>General</h3>
          <AField label="Website Name" value={form.siteName} onChange={(v) => set("siteName", v)} />
          <AField label="Tagline" value={form.tagline} onChange={(v) => set("tagline", v)} />
          <AField label="Logo URL" value={form.logo} onChange={(v) => set("logo", v)} />
          <AField label="Favicon URL" value={form.favicon} onChange={(v) => set("favicon", v)} />
        </div>

        <div className="a-panel">
          <h3>Contact Information</h3>
          <AField label="Phone" value={get("contact.phone")} onChange={(v) => set("contact.phone", v)} />
          <AField label="Emergency Phone" value={get("contact.emergencyPhone")} onChange={(v) => set("contact.emergencyPhone", v)} hint="Used by the Emergency Call button (tel: link) site-wide." />
          <AField label="WhatsApp Number" value={get("contact.whatsapp")} onChange={(v) => set("contact.whatsapp", v)} />
          <AField label="Email" type="email" value={get("contact.email")} onChange={(v) => set("contact.email", v)} />
          <AField label="Address" value={get("contact.address")} onChange={(v) => set("contact.address", v)} textarea />
          <AField label="Google Maps URL" value={form.mapsUrl} onChange={(v) => set("mapsUrl", v)} hint="Used by the 'Get Directions' button." />
        </div>

        <div className="a-panel">
          <h3>Social Links</h3>
          <AField label="Facebook URL" value={get("social.facebook")} onChange={(v) => set("social.facebook", v)} />
          <AField label="Instagram URL" value={get("social.instagram")} onChange={(v) => set("social.instagram", v)} />
          <AField label="YouTube URL" value={get("social.youtube")} onChange={(v) => set("social.youtube", v)} />
          <AField label="X (Twitter) URL" value={get("social.x")} onChange={(v) => set("social.x", v)} />
        </div>

        <div className="a-panel">
          <h3>Opening Hours</h3>
          <AField label="OPD Morning" value={get("timings.opdMorning")} onChange={(v) => set("timings.opdMorning", v)} placeholder="9:00 AM - 1:00 PM" />
          <AField label="OPD Evening" value={get("timings.opdEvening")} onChange={(v) => set("timings.opdEvening", v)} placeholder="6:00 PM - 8:00 PM" />
          <AField label="Working Days" value={get("timings.days")} onChange={(v) => set("timings.days", v)} placeholder="Mon - Sat" />
          <AField label="Appointment Hours" value={get("timings.appointmentHours")} onChange={(v) => set("timings.appointmentHours", v)} />
          <AField label="Emergency Availability" value={get("timings.emergency")} onChange={(v) => set("timings.emergency", v)} placeholder="24/7 phone assistance" />
        </div>

        <div className="a-panel">
          <h3>Footer &amp; Maintenance</h3>
          <AField label="Footer Text" value={form.footerText} onChange={(v) => set("footerText", v)} textarea />
          <ACheckbox label="Maintenance Mode" checked={form.maintenanceMode} onChange={(v) => set("maintenanceMode", v)} />
        </div>

        <button type="submit" className="btn primary" disabled={saving}>{saving ? "Saving..." : "Save Settings"}</button>
      </form>
    </div>
  );
}
