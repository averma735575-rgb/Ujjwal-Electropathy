import mongoose from "mongoose";

const EmergencyRequestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    message: String,
    status: {
      type: String,
      enum: ["New", "Contacted", "Resolved"],
      default: "New",
      index: true
    }
  },
  { timestamps: true }
);

export default mongoose.model("EmergencyRequest", EmergencyRequestSchema);
