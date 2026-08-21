import { Router } from "express";
import auth from "../middleware/auth.js";
import { asyncHandler, ok, fail } from "../utils/response.js";
import categoryController from "../controllers/categoryController.js";
import { Category, Product } from "../models/index.js";

function slugify(text) {
  return (text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const router = Router();

// Public: active categories only (used on the products page for filtering).
router.get("/", asyncHandler(categoryController.listPublic));

// Admin: all categories, each annotated with a live product count and a slug,
// so the admin table can show Name / Image / Slug / Icon / Product Count / Order / Status.
router.get(
  "/admin",
  auth,
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.search) {
      const regex = new RegExp(req.query.search.trim(), "i");
      filter.$or = [{ name: regex }, { description: regex }];
    }
    const categories = await Category.find(filter).sort({ order: 1, name: 1 });
    const counts = await Product.aggregate([
      { $match: { categoryRef: { $ne: null } } },
      { $group: { _id: "$categoryRef", count: { $sum: 1 } } }
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
    const items = categories.map((c) => ({
      ...c.toObject(),
      slug: slugify(c.name),
      productCount: countMap.get(String(c._id)) || 0
    }));
    return ok(res, { items, total: items.length, page: 1, pages: 1 });
  })
);

router.patch("/reorder", auth, asyncHandler(categoryController.reorder));
router.get("/:id", asyncHandler(categoryController.getOne));
router.post("/", auth, asyncHandler(categoryController.create));
router.put("/:id", auth, asyncHandler(categoryController.update));
router.patch("/:id/toggle", auth, asyncHandler(categoryController.toggleActive));

// Deleting a category that still has products assigned to it would silently
// orphan those products' categoryRef, so this is blocked with a clear message
// telling the admin how many products need to be reassigned/removed first.
router.delete(
  "/:id",
  auth,
  asyncHandler(async (req, res) => {
    const inUse = await Product.countDocuments({ categoryRef: req.params.id });
    if (inUse > 0) {
      return fail(
        res,
        `Cannot delete this category: ${inUse} product${inUse === 1 ? " is" : "s are"} still assigned to it. Reassign or delete ${inUse === 1 ? "that product" : "those products"} first.`,
        409
      );
    }
    const item = await Category.findByIdAndDelete(req.params.id);
    if (!item) return fail(res, "Category not found", 404);
    return ok(res, item, "Category deleted successfully");
  })
);

export default router;
