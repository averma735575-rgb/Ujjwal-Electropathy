import { Router } from "express";
import auth from "../middleware/auth.js";
import { asyncHandler } from "../utils/response.js";
import { upload } from "../middleware/upload.js";
import * as c from "../controllers/uploadController.js";

const router = Router();
router.post("/", auth, upload.single("image"), asyncHandler(c.uploadImage));

export default router;
