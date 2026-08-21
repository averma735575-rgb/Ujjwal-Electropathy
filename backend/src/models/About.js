import mongoose from "mongoose";

const AboutSchema = new mongoose.Schema(
  {
    smallHeading: { type: String, default: "About Us" },
    mainHeading: { type: String, default: "Ujjwal Electropathy" },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    mission: { type: String, default: "" },
    vision: { type: String, default: "" },
    experience: { type: String, default: "" },
    patientsCount: { type: String, default: "" },
    servicesCount: { type: String, default: "" },
    supportText: { type: String, default: "" },
    ctaText: { type: String, default: "More about us" },
    ctaLink: { type: String, default: "/about" },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model("About", AboutSchema);
