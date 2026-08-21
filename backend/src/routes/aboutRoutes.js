import { Router } from "express";
import auth from "../middleware/auth.js";
import { asyncHandler } from "../utils/response.js";
import * as c from "../controllers/aboutController.js";

const router = Router();
router.get("/", asyncHandler(c.getAbout));
router.put("/", auth, asyncHandler(c.updateAbout));

export default router;
