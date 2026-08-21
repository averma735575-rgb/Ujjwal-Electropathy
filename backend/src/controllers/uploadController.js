import crypto from "crypto";
import path from "path";
import { getBucket, extractGridFsId, toObjectId } from "../utils/gridfs.js";
import { ok, fail } from "../utils/response.js";

export async function uploadImage(req, res) {
  if (!req.file) return fail(res, "No file uploaded", 400);
  if (!req.file.buffer || !req.file.buffer.length) return fail(res, "Uploaded file is empty or corrupted", 400);

  let bucket;
  try {
    bucket = getBucket();
  } catch (err) {
    return fail(res, "Database not connected. Please try again in a moment.", 503);
  }

  const safeExt = path.extname(req.file.originalname || "").toLowerCase().replace(/[^.a-z0-9]/g, "");
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${safeExt}`;

  const uploadStream = bucket.openUploadStream(uniqueName, {
    contentType: req.file.mimetype,
    metadata: { contentType: req.file.mimetype, originalName: req.file.originalname }
  });

  uploadStream.on("error", () => {
    if (!res.headersSent) fail(res, "Failed to store image. Please try again.", 500);
  });

  uploadStream.on("finish", async () => {
    const fileId = String(uploadStream.id);
    const url = `/api/files/${fileId}`;

    // If this upload is replacing an existing image (the caller passes the
    // previous value as `replaces`), clean up the old GridFS file so storage
    // doesn't grow unbounded with orphaned images. Best-effort: failures here
    // must never fail the (already-successful) upload response.
    const oldId = extractGridFsId(req.body?.replaces);
    if (oldId && oldId !== fileId) {
      bucket.delete(toObjectId(oldId)).catch(() => {});
    }

    return ok(res, { url, id: fileId, filename: uniqueName }, "Image uploaded successfully");
  });

  uploadStream.end(req.file.buffer);
}
