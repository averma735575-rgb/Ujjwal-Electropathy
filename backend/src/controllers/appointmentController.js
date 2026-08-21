import crypto from "crypto";
import { Appointment } from "../models/index.js";
import { ok, fail } from "../utils/response.js";

const STATUSES = ["Pending", "Confirmed", "Completed", "Cancelled"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[\d+\-()\s]{7,20}$/;

export async function create(req, res) {
  const { firstName, lastName, patientName, phone, email, doctor, service, appointmentDate, appointmentTime } = req.body;

  const fullName = patientName || [firstName, lastName].filter(Boolean).join(" ").trim();
  if (!fullName) return fail(res, "Patient name is required", 400, { patientName: "Required" });
  if (!phone || !PHONE_RE.test(phone)) return fail(res, "A valid phone number is required", 400, { phone: "Invalid phone number" });
  if (email && !EMAIL_RE.test(email)) return fail(res, "Invalid email address", 400, { email: "Invalid email" });
  if (!appointmentDate || !DATE_RE.test(appointmentDate)) return fail(res, "A valid appointment date is required", 400, { appointmentDate: "Invalid date" });
  if (new Date(appointmentDate) < new Date(new Date().toDateString())) return fail(res, "Appointment date cannot be in the past", 400, { appointmentDate: "Date in the past" });
  if (!appointmentTime) return fail(res, "Appointment time is required", 400, { appointmentTime: "Required" });

  if (doctor) {
    const conflict = await Appointment.findOne({
      doctor, appointmentDate, appointmentTime, status: { $in: ["Pending", "Confirmed"] }
    });
    if (conflict) return fail(res, "That doctor is already booked for the selected date and time.", 409);
  }

  const appointment = await Appointment.create({
    ...req.body,
    patientName: fullName,
    appointmentId: "UJW-" + crypto.randomBytes(4).toString("hex").toUpperCase()
  });

  return ok(res, appointment, "Appointment submitted successfully", 201);
}

export async function listAdmin(req, res) {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 50, 200);
  const filter = {};
  if (req.query.status && req.query.status !== "All") filter.status = req.query.status;
  if (req.query.search) {
    const regex = new RegExp(req.query.search.trim(), "i");
    filter.$or = [{ patientName: regex }, { phone: regex }, { email: regex }, { appointmentId: regex }];
  }
  if (req.query.date) filter.appointmentDate = req.query.date;

  const [items, total] = await Promise.all([
    Appointment.find(filter)
      .populate("doctor", "name")
      .populate("service", "name")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Appointment.countDocuments(filter)
  ]);

  return ok(res, { items, total, page, pages: Math.ceil(total / limit) || 1 });
}

export async function updateStatus(req, res) {
  if (!STATUSES.includes(req.body.status)) return fail(res, "Invalid status", 400);
  const appointment = await Appointment.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!appointment) return fail(res, "Appointment not found", 404);
  return ok(res, appointment, "Status updated");
}

export async function remove(req, res) {
  const appointment = await Appointment.findByIdAndDelete(req.params.id);
  if (!appointment) return fail(res, "Appointment not found", 404);
  return ok(res, appointment, "Appointment deleted");
}
