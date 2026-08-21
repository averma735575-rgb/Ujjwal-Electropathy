import { Router } from "express";
import auth from "../middleware/auth.js";
import { asyncHandler } from "../utils/response.js";
import * as c from "../controllers/reviewController.js";

const router = Router();
router.get("/", asyncHandler(c.listPublic));
router.get("/admin", auth, asyncHandler(c.listAdmin));
router.post("/", auth, asyncHandler(c.create));
router.put("/:id", auth, asyncHandler(c.update));
router.patch("/:id/approve", auth, asyncHandler(c.approve));
router.patch("/:id/featured", auth, asyncHandler(c.toggleFeatured));
router.patch("/:id/toggle", auth, asyncHandler(c.toggleActive));
router.delete("/:id", auth, asyncHandler(c.remove));

export default router;
