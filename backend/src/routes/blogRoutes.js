import { Router } from "express";
import { asyncHandler } from "../utils/response.js";
import { crudRoutes } from "./crudRoutes.js";
import blogController from "../controllers/blogController.js";

const router = crudRoutes(blogController);
router.get("/slug/:slug", asyncHandler(blogController.getBySlug));

export default router;
