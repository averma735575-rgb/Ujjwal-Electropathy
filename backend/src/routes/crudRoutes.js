import { Router } from "express";
import auth from "../middleware/auth.js";
import { asyncHandler } from "../utils/response.js";

/**
 * Builds a standard router for a crudFactory controller.
 * GET    /            -> public list (active/published only)
 * GET    /admin        -> admin list (all, paginated)
 * GET    /:id          -> get one
 * POST   /             -> create (auth)
 * PUT    /:id          -> update (auth)
 * DELETE /:id          -> delete (auth)
 * PATCH  /:id/toggle   -> toggle active (auth)
 * PATCH  /reorder      -> bulk reorder (auth)
 */
export function crudRoutes(controller, { reorder = false } = {}) {
  const router = Router();

  router.get("/", asyncHandler(controller.listPublic));
  router.get("/admin", auth, asyncHandler(controller.listAdmin));
  if (reorder) router.patch("/reorder", auth, asyncHandler(controller.reorder));
  router.get("/:id", asyncHandler(controller.getOne));
  router.post("/", auth, asyncHandler(controller.create));
  router.put("/:id", auth, asyncHandler(controller.update));
  router.patch("/:id/toggle", auth, asyncHandler(controller.toggleActive));
  router.delete("/:id", auth, asyncHandler(controller.remove));

  return router;
}
