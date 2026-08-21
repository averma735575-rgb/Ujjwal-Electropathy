import mongoose from "mongoose";

const AppointmentSchema = new mongoose.Schema(
  {
    appointmentId: { type: String, unique: true },
    firstName: String,
    lastName: String,
    patientName: { type: String, required: true }, // kept for backward compatibility
    phone: { type: String, required: true },
    email: String,
    age: Number,
    gender: String,
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
    service: { type: mongoose.Schema.Types.ObjectId, ref: "Service" },
    appointmentDate: { type: String, required: true },
    appointmentTime: { type: String, required: true },
    message: String,
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Completed", "Cancelled"],
      default: "Pending",
      index: true
    }
  },
  { timestamps: true }
);

export default mongoose.model("Appointment", AppointmentSchema);
