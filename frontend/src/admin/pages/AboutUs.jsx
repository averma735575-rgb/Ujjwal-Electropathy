import React, { useEffect, useState } from "react";
import { api } from "../../api";
import { useToast } from "../Toast";
import { AField } from "../ui";

export default function AboutUs() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    api.get("/about").then((res) => setForm(res.data.data || {})).catch(() => toast.error("Unable to load About Us content."));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put("/about", form);
      setForm(res.data.data);
      toast.success("About Us updated successfully.");
    } catch {
      toast.error("Unable to save changes.");
    } finally {
      setSaving(false);
    }
  }

  if (!form) return <div className="a-page"><p>Loading...</p></div>;

  return (
    <div className="a-page">
      <div className="a-page-head"><h1>About Us</h1></div>
      <form className="a-form a-panel" onSubmit={handleSave}>
        <AField label="Small Heading" value={form.smallHeading} onChange={(v) => set("smallHeading", v)} />
        <AField label="Main Heading" value={form.mainHeading} onChange={(v) => set("mainHeading", v)} required />
        <AField label="Description" value={form.description} onChange={(v) => set("description", v)} textarea />
        <AField label="About Image URL" value={form.image} onChange={(v) => set("image", v)} />
        <AField label="Mission" value={form.mission} onChange={(v) => set("mission", v)} textarea />
        <AField label="Vision" value={form.vision} onChange={(v) => set("vision", v)} textarea />
        <AField label="Experience" value={form.experience} onChange={(v) => set("experience", v)} placeholder="10+ Years" />
        <AField label="Patients Count" value={form.patientsCount} onChange={(v) => set("patientsCount", v)} placeholder="5000+" />
        <AField label="Services Count" value={form.servicesCount} onChange={(v) => set("servicesCount", v)} placeholder="20+" />
        <AField label="Support Text" value={form.supportText} onChange={(v) => set("supportText", v)} placeholder="24/7 phone assistance" />
        <AField label="CTA Button Text" value={form.ctaText} onChange={(v) => set("ctaText", v)} />
        <AField label="CTA Button Link" value={form.ctaLink} onChange={(v) => set("ctaLink", v)} />
        <button type="submit" className="btn primary" disabled={saving}>{saving ? "Saving..." : "Save Changes"}</button>
      </form>
    </div>
  );
}
