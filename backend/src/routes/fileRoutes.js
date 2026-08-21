import { Router } from "express";
import auth from "../middleware/auth.js";
import { asyncHandler, ok, fail } from "../utils/response.js";
import { getBucket, isValidObjectId, toObjectId } from "../utils/gridfs.js";

const router = Router();

// Public: every visitor to the website needs to load product/doctor/hero
// images, not just logged-in admins, so this stays unauthenticated (read-only).
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!isValidObjectId(id)) return fail(res, "Invalid image id", 400);

    let bucket;
    try {
      bucket = getBucket();
    } catch {
      return fail(res, "Database not connected. Please try again in a moment.", 503);
    }

    const _id = toObjectId(id);
    const files = await bucket.find({ _id }).toArray();
    if (!files.length) return fail(res, "Image not found", 404);

    const file = files[0];
    res.set("Content-Type", file.metadata?.contentType || file.contentType || "application/octet-stream");
    res.set("Cache-Control", "public, max-age=31536000, immutable");

    const stream = bucket.openDownloadStream(_id);
    stream.on("error", () => {
      if (!res.headersSent) fail(res, "Image not found", 404);
    });
    stream.pipe(res);
  })
);

// Admin-only: explicit delete, used when an admin removes a product/image
// entirely (rather than replacing it, which is handled inline by the upload
// endpoint via the `replaces` field).
router.delete(
  "/:id",
  auth,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!isValidObjectId(id)) return fail(res, "Invalid image id", 400);

    let bucket;
    try {
      bucket = getBucket();
    } catch {
      return fail(res, "Database not connected. Please try again in a moment.", 503);
    }

    try {
      await bucket.delete(toObjectId(id));
    } catch {
      // Already deleted / never existed — treat as success so cleanup calls never surface errors to the admin.
    }
    return ok(res, null, "Image deleted successfully");
  })
);

export default router;
