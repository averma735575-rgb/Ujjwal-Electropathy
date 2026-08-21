import { Router } from "express";
import auth from "../middleware/auth.js";
import { asyncHandler, ok, fail } from "../utils/response.js";
import { crudRoutes } from "./crudRoutes.js";
import productController from "../controllers/productController.js";
import { Product } from "../models/index.js";

const router = crudRoutes(productController);

router.patch(
  "/:id/featured",
  auth,
  asyncHandler(async (req, res) => {
    const item = await Product.findById(req.params.id);
    if (!item) return fail(res, "Product not found", 404);
    item.featured = !item.featured;
    await item.save();
    return ok(res, item, `Marked as ${item.featured ? "featured" : "not featured"}`);
  })
);

export default router;
