import { Router } from "express";
import auth from "../middleware/auth.js";
import { asyncHandler } from "../utils/response.js";
import * as c from "../controllers/settingsController.js";

const router = Router();
router.get("/", asyncHandler(c.getSettings));
router.put("/", auth, asyncHandler(c.updateSettings));

export default router;
