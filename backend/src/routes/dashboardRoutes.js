import { Router } from "express";
import auth from "../middleware/auth.js";
import { asyncHandler } from "../utils/response.js";
import * as c from "../controllers/dashboardController.js";

const router = Router();
router.get("/stats", auth, asyncHandler(c.stats));

export default router;
