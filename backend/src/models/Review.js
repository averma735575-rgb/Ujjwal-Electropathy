import mongoose from "mongoose";

const ReviewSchema = new mongoose.Schema(
  {
    patientName: { type: String, required: true },
    image: { type: String, default: "" },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    review: { type: String, required: true },
    date: { type: Date, default: Date.now },
    featured: { type: Boolean, default: false },
    approved: { type: Boolean, default: false, index: true },
    active: { type: Boolean, default: true, index: true }
  },
  { timestamps: true }
);

export default mongoose.model("Review", ReviewSchema);
