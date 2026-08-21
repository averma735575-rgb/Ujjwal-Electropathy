import { Router } from "express";
import auth from "../middleware/auth.js";
import { asyncHandler } from "../utils/response.js";
import * as c from "../controllers/emergencyController.js";

const router = Router();
router.get("/number", asyncHandler(c.publicNumber));
router.post("/", asyncHandler(c.create));
router.get("/", auth, asyncHandler(c.listAdmin));
router.put("/:id/status", auth, asyncHandler(c.updateStatus));
router.delete("/:id", auth, asyncHandler(c.remove));

export default router;
