import mongoose from "mongoose";

const SettingsSchema = new mongoose.Schema(
  {
    siteName: { type: String, default: "Ujjwal Electropathy" },
    tagline: { type: String, default: "Care That Puts You First." },
    logo: { type: String, default: "" },
    favicon: { type: String, default: "" },
    contact: {
      phone: { type: String, default: "" },
      emergencyPhone: { type: String, default: "" },
      whatsapp: { type: String, default: "" },
      email: { type: String, default: "" },
      address: { type: String, default: "" }
    },
    mapsUrl: { type: String, default: "" },
    social: {
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
      youtube: { type: String, default: "" },
      x: { type: String, default: "" }
    },
    timings: {
      opdMorning: { type: String, default: "" },
      opdEvening: { type: String, default: "" },
      days: { type: String, default: "" },
      appointmentHours: { type: String, default: "" },
      emergency: { type: String, default: "24/7 phone assistance" }
    },
    footerText: { type: String, default: "" },
    maintenanceMode: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("Settings", SettingsSchema);
