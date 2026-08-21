import { Review } from "../models/index.js";
import { ok, fail } from "../utils/response.js";

export async function listPublic(req, res) {
  const items = await Review.find({ active: true, approved: true }).sort({ featured: -1, createdAt: -1 });
  return ok(res, items);
}

export async function listAdmin(req, res) {
  const items = await Review.find().sort({ createdAt: -1 });
  return ok(res, items);
}

export async function create(req, res) {
  const item = await Review.create(req.body);
  return ok(res, item, "Review created", 201);
}

export async function update(req, res) {
  const item = await Review.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!item) return fail(res, "Review not found", 404);
  return ok(res, item, "Review updated");
}

export async function remove(req, res) {
  const item = await Review.findByIdAndDelete(req.params.id);
  if (!item) return fail(res, "Review not found", 404);
  return ok(res, item, "Review deleted");
}

export async function approve(req, res) {
  const item = await Review.findByIdAndUpdate(req.params.id, { approved: true }, { new: true });
  if (!item) return fail(res, "Review not found", 404);
  return ok(res, item, "Review approved");
}

export async function toggleFeatured(req, res) {
  const item = await Review.findById(req.params.id);
  if (!item) return fail(res, "Review not found", 404);
  item.featured = !item.featured;
  await item.save();
  return ok(res, item, `Marked as ${item.featured ? "featured" : "not featured"}`);
}

export async function toggleActive(req, res) {
  const item = await Review.findById(req.params.id);
  if (!item) return fail(res, "Review not found", 404);
  item.active = !item.active;
  await item.save();
  return ok(res, item, `Marked as ${item.active ? "active" : "inactive"}`);
}
