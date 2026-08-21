import crypto from "crypto";
import { Order } from "../models/index.js";
import { ok, fail } from "../utils/response.js";

const STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

export async function listAdmin(req, res) {
  const filter = {};
  if (req.query.status && req.query.status !== "All") filter.status = req.query.status;
  if (req.query.search) {
    const regex = new RegExp(req.query.search.trim(), "i");
    filter.$or = [{ customerName: regex }, { phone: regex }, { orderId: regex }];
  }
  const items = await Order.find(filter).sort({ createdAt: -1 });
  return ok(res, items);
}

export async function create(req, res) {
  const { customerName, phone } = req.body;
  if (!customerName || !phone) return fail(res, "Customer name and phone are required", 400);
  const order = await Order.create({ ...req.body, orderId: "ORD-" + crypto.randomBytes(4).toString("hex").toUpperCase() });
  return ok(res, order, "Order created", 201);
}

export async function updateStatus(req, res) {
  if (!STATUSES.includes(req.body.status)) return fail(res, "Invalid status", 400);
  const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!order) return fail(res, "Order not found", 404);
  return ok(res, order, "Order status updated");
}

export async function remove(req, res) {
  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) return fail(res, "Order not found", 404);
  return ok(res, order, "Order deleted");
}
