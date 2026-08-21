import mongoose from "mongoose";

const ServiceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    shortDescription: { type: String, default: "" },
    description: { type: String, default: "" }, // legacy field, kept working
    fullDescription: { type: String, default: "" },
    image: { type: String, default: "" },
    icon: { type: String, default: "" },
    benefits: { type: [String], default: [] },
    order: { type: Number, default: 0 },
    status: { type: Boolean, default: true }, // legacy field, kept working
    active: { type: Boolean, default: true, index: true }
  },
  { timestamps: true }
);

export default mongoose.model("Service", ServiceSchema);
