import { Router } from "express";
import auth from "../middleware/auth.js";
import { asyncHandler } from "../utils/response.js";
import * as authController from "../controllers/authController.js";

const router = Router();
router.post("/login", asyncHandler(authController.login));
router.get("/me", auth, asyncHandler(authController.me));

export default router;
