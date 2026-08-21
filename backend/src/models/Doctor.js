import mongoose from "mongoose";

const DoctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    image: { type: String, default: "" },
    qualification: { type: String, default: "" },
    specialization: { type: String, default: "", index: true },
    experience: { type: String, default: "" },
    shortBio: { type: String, default: "" },
    biography: { type: String, default: "" }, // kept for backward compatibility with existing data
    consultationTiming: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    order: { type: Number, default: 0 },
    availability: { type: Boolean, default: true }, // legacy field, kept working
    active: { type: Boolean, default: true, index: true }
  },
  { timestamps: true }
);

export default mongoose.model("Doctor", DoctorSchema);
