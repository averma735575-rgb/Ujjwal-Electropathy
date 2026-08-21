import { ContactMessage } from "../models/index.js";
import { ok, fail } from "../utils/response.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STATUSES = ["New", "Read", "Replied", "Archived"];

export async function create(req, res) {
  const { firstName, lastName, name, email, message } = req.body;
  const fullName = name || [firstName, lastName].filter(Boolean).join(" ").trim();
  if (!fullName) return fail(res, "Name is required", 400, { name: "Required" });
  if (!email || !EMAIL_RE.test(email)) return fail(res, "A valid email is required", 400, { email: "Invalid email" });
  if (!message || !message.trim()) return fail(res, "Message is required", 400, { message: "Required" });

  const record = await ContactMessage.create({ ...req.body, name: fullName });
  return ok(res, record, "Message sent successfully", 201);
}

export async function listAdmin(req, res) {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 50, 200);
  const filter = {};
  if (req.query.status && req.query.status !== "All") filter.status = req.query.status;
  if (req.query.search) {
    const regex = new RegExp(req.query.search.trim(), "i");
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }, { subject: regex }];
  }
  const [items, total] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    ContactMessage.countDocuments(filter)
  ]);
  return ok(res, { items, total, page, pages: Math.ceil(total / limit) || 1 });
}

export async function updateStatus(req, res) {
  if (!STATUSES.includes(req.body.status)) return fail(res, "Invalid status", 400);
  const record = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status, isRead: req.body.status !== "New" },
    { new: true }
  );
  if (!record) return fail(res, "Message not found", 404);
  return ok(res, record, "Status updated");
}

export async function remove(req, res) {
  const record = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!record) return fail(res, "Message not found", 404);
  return ok(res, record, "Message deleted");
}
