import { EmergencyRequest, Settings } from "../models/index.js";
import { ok, fail } from "../utils/response.js";

const STATUSES = ["New", "Contacted", "Resolved"];

export async function create(req, res) {
  const { name, phone } = req.body;
  if (!name || !phone) return fail(res, "Name and phone are required", 400);
  const record = await EmergencyRequest.create(req.body);
  return ok(res, record, "Emergency request received. Our team will contact you shortly.", 201);
}

export async function listAdmin(req, res) {
  const filter = {};
  if (req.query.status && req.query.status !== "All") filter.status = req.query.status;
  const items = await EmergencyRequest.find(filter).sort({ createdAt: -1 });
  return ok(res, items);
}

export async function updateStatus(req, res) {
  if (!STATUSES.includes(req.body.status)) return fail(res, "Invalid status", 400);
  const record = await EmergencyRequest.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!record) return fail(res, "Request not found", 404);
  return ok(res, record, "Status updated");
}

export async function remove(req, res) {
  const record = await EmergencyRequest.findByIdAndDelete(req.params.id);
  if (!record) return fail(res, "Request not found", 404);
  return ok(res, record, "Request deleted");
}

// Public: returns just the configured emergency phone number, no auth required.
export async function publicNumber(req, res) {
  const settings = await Settings.findOne().lean();
  const number = settings?.contact?.emergencyPhone || process.env.EMERGENCY_PHONE || "";
  return ok(res, { emergencyPhone: number });
}
