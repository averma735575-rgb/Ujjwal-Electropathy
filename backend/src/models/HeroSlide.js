import mongoose from "mongoose";

const HeroSlideSchema = new mongoose.Schema(
  {
    badge: { type: String, default: "" },
    title: { type: String, required: true },
    highlight: { type: String, default: "" },
    subtitle: { type: String, default: "" },
    description: { type: String, default: "" },
    image: { type: String, required: true },
    sideImage: { type: String, default: "" },
    primaryButtonText: { type: String, default: "Book Appointment" },
    primaryButtonLink: { type: String, default: "/appointment" },
    secondaryButtonText: { type: String, default: "Emergency Call" },
    secondaryButtonLink: { type: String, default: "tel:" },
    order: { type: Number, default: 0, index: true },
    active: { type: Boolean, default: true, index: true }
  },
  { timestamps: true }
);

export default mongoose.model("HeroSlide", HeroSlideSchema);
