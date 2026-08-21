import mongoose from "mongoose";

const ContactMessageSchema = new mongoose.Schema(
  {
    firstName: String,
    lastName: String,
    name: { type: String, required: true }, // kept for backward compatibility
    email: { type: String, required: true },
    phone: String,
    subject: String,
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false }, // legacy field, kept working
    status: {
      type: String,
      enum: ["New", "Read", "Replied", "Archived"],
      default: "New",
      index: true
    }
  },
  { timestamps: true }
);

export default mongoose.model("ContactMessage", ContactMessageSchema);
